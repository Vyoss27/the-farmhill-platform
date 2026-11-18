"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentStaff } from "@/lib/auth";
import { notifyWaitlistForProduct } from "@/lib/waitlist-notify";
import { createAdminClient } from "@/lib/supabase/admin";

const CATEGORY_VALUES = [
  "melon",
  "buah",
  "buah_potong",
  "paket",
  "paket_melon",
  "minuman",
  "kurma",
  "sayur",
  "snack",
  "frozen",
] as const;

function slugSku(nama: string) {
  return nama
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 24);
}

/** BR-07: cuma admin yang boleh ubah data master produk & harga — sales tidak. */
async function requireAdmin() {
  const staff = await getCurrentStaff();
  if (!staff) return { ok: false as const, error: "Sesi login habis, silakan masuk lagi." };
  if (staff.role !== "admin") return { ok: false as const, error: "Cuma admin yang bisa mengelola data produk." };
  return { ok: true as const, staff };
}

const createSchema = z.object({
  nama: z.string().min(2, "Nama minimal 2 karakter"),
  jenisItem: z.enum(CATEGORY_VALUES),
  asalKebun: z.string().optional(),
  deskripsi: z.string().optional(),
  satuan: z.string().trim().min(1, "Satuan wajib diisi").max(30, "Satuan terlalu panjang"),
  harga: z.coerce.number().min(0, "Harga tidak boleh negatif").max(1_000_000_000, "Harga tidak masuk akal"),
  minOrder: z.coerce.number().int().min(1).max(10000).default(1),
  stokAwal: z.coerce.number().min(0).max(1_000_000).default(0),
  ambangStokTipis: z.coerce.number().min(0).optional(),
  aktifkan: z.coerce.boolean().default(true),
});

export async function createProduct(input: z.infer<typeof createSchema>) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth;

  const parsed = createSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Data tidak valid" };
  const data = parsed.data;

  const baseSku = slugSku(data.nama) || "PRODUK";
  let sku = baseSku;
  let n = 1;
  while (await db.product.findUnique({ where: { sku } })) {
    n++;
    sku = `${baseSku}-${n}`;
  }

  let product;
  try {
    product = await db.product.create({
      data: {
        nama: data.nama,
        sku,
        jenisItem: data.jenisItem,
        asalKebun: data.asalKebun || null,
        deskripsi: data.deskripsi || null,
        ambangStokTipis: data.ambangStokTipis ?? null,
        status: data.aktifkan ? "aktif" : "draft",
        saleUnits: { create: [{ satuan: data.satuan, harga: data.harga, minOrder: data.minOrder }] },
        stock: { create: { jumlah: data.stokAwal, ditahan: 0 } },
      },
    });
  } catch (err) {
    // Dua admin menambah produk bernama sama bersamaan -> SKU bentrok; minta coba lagi, bukan error mentah.
    console.error("[create-product]", err);
    return { ok: false as const, error: "Gagal menyimpan produk (kemungkinan SKU bentrok) — coba lagi." };
  }

  await db.actionLog.create({
    data: {
      entitas: "product",
      entitasId: product.id,
      actorId: auth.staff.id,
      aksi: "buat_produk",
      nilaiBaru: { nama: data.nama, sku, jenisItem: data.jenisItem, harga: data.harga },
    },
  });

  revalidatePath("/admin/stok");
  return { ok: true as const };
}

const updatePriceSchema = z.object({
  saleUnitId: z.string().uuid(),
  satuan: z.string().trim().min(1).max(30),
  harga: z.coerce.number().min(0).max(1_000_000_000),
  minOrder: z.coerce.number().int().min(1).max(10000),
});

export async function updateSaleUnit(input: z.infer<typeof updatePriceSchema>) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth;

  const parsed = updatePriceSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: "Data tidak valid." };
  const { saleUnitId, satuan, harga, minOrder } = parsed.data;

  const before = await db.saleUnit.findUnique({ where: { id: saleUnitId } });
  if (!before) return { ok: false as const, error: "Satuan jual tidak ditemukan." };

  // Tidak ada yang berubah -> jangan menulis apa pun (dan jangan menambah baris audit "ubah_harga" palsu).
  if (before.satuan === satuan && Number(before.harga) === harga && before.minOrder === minOrder) {
    return { ok: true as const };
  }

  await db.saleUnit.update({ where: { id: saleUnitId }, data: { satuan, harga, minOrder } });

  await db.actionLog.create({
    data: {
      entitas: "product",
      entitasId: before.productId,
      actorId: auth.staff.id,
      aksi: "ubah_harga",
      nilaiLama: { satuan: before.satuan, harga: before.harga.toString(), minOrder: before.minOrder },
      nilaiBaru: { satuan, harga, minOrder },
    },
  });

  revalidatePath("/admin/stok");
  return { ok: true as const };
}

const updateStatusSchema = z.object({
  productId: z.string().uuid(),
  status: z.enum(["aktif", "draft", "habis"]),
});

export async function updateProductStatus(input: z.infer<typeof updateStatusSchema>) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth;

  const parsed = updateStatusSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: "Data tidak valid." };
  const { productId, status } = parsed.data;

  const before = await db.product.findUnique({ where: { id: productId } });
  if (!before) return { ok: false as const, error: "Produk tidak ditemukan." };

  await db.product.update({ where: { id: productId }, data: { status } });

  await db.actionLog.create({
    data: {
      entitas: "product",
      entitasId: productId,
      actorId: auth.staff.id,
      aksi: "ubah_status_produk",
      nilaiLama: { status: before.status },
      nilaiBaru: { status },
    },
  });

  revalidatePath("/admin/stok");
  revalidatePath("/store/katalog");
  revalidatePath("/store");
  // Produk dibuka lagi setelah habis -> kabari pelanggan yang menunggu (hanya terkirim kalau stoknya memang ada).
  if (status === "aktif" && before.status !== "aktif") await notifyWaitlistForProduct(productId);
  return { ok: true as const };
}


const PRODUCT_PHOTO_BUCKET = "product-images";
const PRODUCT_PHOTO_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
const PRODUCT_PHOTO_MAX_BYTES = 900_000;

function getProductPhotoStoragePath(url: string) {
  const marker = `/storage/v1/object/public/${PRODUCT_PHOTO_BUCKET}/`;
  const index = url.indexOf(marker);
  if (index < 0) return null;
  try {
    return decodeURIComponent(url.slice(index + marker.length).split("?")[0]);
  } catch {
    return null;
  }
}

/** Upload/ganti foto utama produk. Hanya admin yang dapat mengunggah; file disimpan di Supabase Storage. */
export async function updateProductPhoto(formData: FormData) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth;

  const parsedId = z.string().uuid().safeParse(formData.get("productId"));
  if (!parsedId.success) return { ok: false as const, error: "Produk tidak valid." };
  const file = formData.get("foto");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false as const, error: "Pilih foto produk terlebih dahulu." };
  }
  if (!PRODUCT_PHOTO_TYPES[file.type]) {
    return { ok: false as const, error: "Format foto harus JPG, PNG, atau WebP." };
  }
  if (file.size > PRODUCT_PHOTO_MAX_BYTES) {
    return { ok: false as const, error: "Ukuran foto setelah kompresi maksimal 900 KB." };
  }

  const product = await db.product.findUnique({
    where: { id: parsedId.data },
    include: { photos: { orderBy: { urutan: "asc" } } },
  });
  if (!product) return { ok: false as const, error: "Produk tidak ditemukan." };

  let storage: ReturnType<typeof createAdminClient>["storage"];
  try {
    storage = createAdminClient().storage;
  } catch (error) {
    console.error("[product-photo] Supabase Storage belum terkonfigurasi", error);
    return { ok: false as const, error: "Penyimpanan foto belum dikonfigurasi. Periksa SUPABASE_SERVICE_ROLE_KEY." };
  }
  const { data: buckets, error: listError } = await storage.listBuckets();
  if (listError) {
    console.error("[product-photo] Gagal memeriksa bucket", listError);
    return { ok: false as const, error: "Tidak dapat mengakses penyimpanan foto. Periksa konfigurasi Supabase." };
  }

  const bucket = buckets?.find((item) => item.name === PRODUCT_PHOTO_BUCKET);
  if (!bucket) {
    const { error: createError } = await storage.createBucket(PRODUCT_PHOTO_BUCKET, {
      public: true,
      fileSizeLimit: "1MB",
      allowedMimeTypes: Object.keys(PRODUCT_PHOTO_TYPES),
    });
    if (createError && !createError.message.toLowerCase().includes("already exists")) {
      console.error("[product-photo] Gagal membuat bucket", createError);
      return { ok: false as const, error: "Gagal menyiapkan penyimpanan foto di Supabase." };
    }
  } else if (!bucket.public) {
    const { error: updateBucketError } = await storage.updateBucket(PRODUCT_PHOTO_BUCKET, {
      public: true,
      fileSizeLimit: "1MB",
      allowedMimeTypes: Object.keys(PRODUCT_PHOTO_TYPES),
    });
    if (updateBucketError) {
      console.error("[product-photo] Gagal mengatur bucket menjadi publik", updateBucketError);
      return { ok: false as const, error: "Bucket foto harus dapat dibaca publik agar tampil di katalog." };
    }
  }

  const extension = PRODUCT_PHOTO_TYPES[file.type];
  const path = `${product.id}/${crypto.randomUUID()}.${extension}`;
  const { error: uploadError } = await storage.from(PRODUCT_PHOTO_BUCKET).upload(path, file, {
    contentType: file.type,
    cacheControl: "31536000",
    upsert: false,
  });
  if (uploadError) {
    console.error("[product-photo] Upload gagal", uploadError);
    return { ok: false as const, error: "Foto gagal diunggah. Coba lagi." };
  }

  const { data: publicData } = storage.from(PRODUCT_PHOTO_BUCKET).getPublicUrl(path);
  const publicUrl = publicData.publicUrl;
  const previousUrl = product.photos[0]?.url ?? null;

  try {
    const primaryPhoto = product.photos[0];
    if (primaryPhoto) {
      await db.productPhoto.update({ where: { id: primaryPhoto.id }, data: { url: publicUrl, urutan: 0 } });
    } else {
      await db.productPhoto.create({ data: { productId: product.id, url: publicUrl, urutan: 0 } });
    }
  } catch (error) {
    console.error("[product-photo] Gagal menyimpan URL foto", error);
    await storage.from(PRODUCT_PHOTO_BUCKET).remove([path]);
    return { ok: false as const, error: "Foto terunggah, tetapi gagal ditautkan ke produk. Coba lagi." };
  }

  try {
    await db.actionLog.create({
      data: {
        entitas: "product",
        entitasId: product.id,
        actorId: auth.staff.id,
        aksi: "ubah_foto_produk",
        nilaiLama: previousUrl ? { fotoUrl: previousUrl } : undefined,
        nilaiBaru: { fotoUrl: publicUrl },
      },
    });
  } catch (error) {
    console.error("[product-photo] Gagal mencatat audit log", error);
  }

  // Hapus objek lama hanya jika memang berasal dari bucket foto produk ini; foto bawaan /public tidak disentuh.
  const previousPath = previousUrl ? getProductPhotoStoragePath(previousUrl) : null;
  if (previousPath) {
    try {
      const { error: removeError } = await storage.from(PRODUCT_PHOTO_BUCKET).remove([previousPath]);
      if (removeError) console.warn("[product-photo] Foto lama tidak berhasil dibersihkan", removeError);
    } catch (error) {
      console.warn("[product-photo] Foto lama tidak berhasil dibersihkan", error);
    }
  }

  revalidatePath("/admin/stok");
  revalidatePath("/store");
  revalidatePath("/store/katalog");
  revalidatePath(`/store/produk/${product.id}`);
  return { ok: true as const, url: publicUrl };
}

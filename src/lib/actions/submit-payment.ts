"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { createAdminClient } from "@/lib/supabase/admin";
import { notifyAdmin } from "@/lib/notify-admin";
import { formatRupiah } from "@/lib/catalog";
import { getCurrentCustomer } from "@/lib/customer-auth";

// Ekstensi diturunkan dari tipe file yang lolos validasi — bukan dari nama file buatan pengguna.
const EXT_BY_TYPE: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };
const ALLOWED_TYPES = Object.keys(EXT_BY_TYPE);
// Form mengompres foto di browser sebelum dikirim (batas body Server Action 1 MB, Vercel 4,5 MB), jadi
// file yang sampai di sini seharusnya jauh lebih kecil. Batas ini hanya jaring pengaman.
const MAX_SIZE = 4 * 1024 * 1024;

const schema = z.object({
  orderId: z.string().uuid(),
  metode: z.enum(["transfer_manual", "qris"]),
});

/** Hanya pemilik akun dari pesanan yang boleh mengunggah bukti pembayaran. */
export async function submitPaymentProof(formData: FormData) {
  const parsed = schema.safeParse({
    orderId: formData.get("orderId"),
    metode: formData.get("metode"),
  });
  if (!parsed.success) return { ok: false as const, error: "Data tidak valid." };
  const { orderId, metode } = parsed.data;

  const file = formData.get("bukti");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false as const, error: "Pilih file bukti transfer dulu." };
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    return { ok: false as const, error: "Format file harus JPG, PNG, atau WebP." };
  }
  if (file.size > MAX_SIZE) {
    return { ok: false as const, error: "Ukuran file terlalu besar (maksimal 4MB)." };
  }

  const customer = await getCurrentCustomer();
  if (!customer) return { ok: false as const, error: "Silakan login untuk mengunggah bukti pembayaran." };

  const order = await db.order.findFirst({ where: { id: orderId, customerId: customer.id }, include: { customer: true } });
  if (!order) return { ok: false as const, error: "Pesanan tidak ditemukan." };
  if (order.status !== "menunggu_bayar") {
    return { ok: false as const, error: "Pesanan ini tidak sedang menunggu pembayaran." };
  }

  const existingPending = await db.payment.findFirst({ where: { orderId, status: "pending" } });
  if (existingPending) {
    return { ok: false as const, error: "Bukti transfer untuk pesanan ini masih menunggu diverifikasi sales." };
  }

  const ext = EXT_BY_TYPE[file.type] ?? "jpg";
  const path = `${orderId}/${Date.now()}.${ext}`;
  const supabase = createAdminClient();
  const { error: uploadError } = await supabase.storage
    .from("bukti-pembayaran")
    .upload(path, file, { contentType: file.type });
  if (uploadError) return { ok: false as const, error: "Gagal upload bukti, coba lagi." };

  try {
    await db.payment.create({
      data: { orderId, metode, nominal: order.total, buktiUrl: path, status: "pending" },
    });
  } catch (err) {
    // Catat gagal -> hapus file yang sudah terlanjur terupload supaya tidak jadi sampah di storage.
    console.error("[submit-payment] Gagal menyimpan pembayaran", err);
    await supabase.storage.from("bukti-pembayaran").remove([path]);
    return { ok: false as const, error: "Gagal menyimpan bukti bayar, coba lagi." };
  }

  revalidatePath(`/store/pesanan/${orderId}`);
  revalidatePath(`/admin/pesanan/${orderId}`);
  revalidatePath("/admin/pembayaran");

  // Admin perlu tahu ada bukti bayar yang menunggu diverifikasi.
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  await notifyAdmin({
    subject: `Bukti bayar masuk dari ${order.customer.nama}`,
    text: `Bukti pembayaran masuk dari ${order.customer.nama} untuk pesanan #${orderId.slice(0, 8).toUpperCase()} (${formatRupiah(Number(order.total))}).\nVerifikasi di: ${appUrl}/admin/pembayaran`,
  });

  return { ok: true as const };
}

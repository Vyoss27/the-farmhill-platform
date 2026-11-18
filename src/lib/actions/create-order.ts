"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { notifyAdmin } from "@/lib/notify-admin";
import { formatRupiah } from "@/lib/catalog";
import { JAM_SLOT_KOSONG, isValidJamKirim, jamSekarangWib } from "@/lib/slot";
import { resolveVoucherDiscount } from "@/lib/voucher";
import { melonSizeAvgKg, melonSizeMinKg } from "@/lib/melon-size";
import { usesUnitStock } from "@/lib/stock-target";
import { reserveStock, stockKey } from "@/lib/stock-ops";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { isPlausibleWa } from "@/lib/wa";
import { findCustomerByWa, waForStorage } from "@/lib/customer";
import { clientIp, rateLimit } from "@/lib/rate-limit";

/** Error yang pesannya aman ditampilkan ke pelanggan. Error lain (database dsb) cuma di-log, pesannya tidak dibocorkan. */
class OrderError extends Error {}

const cartItemSchema = z
  .object({
    saleUnitId: z.string().uuid("Salah satu item di keranjang tidak valid."),
    // Produk biasa (bukan per-ukuran): qty = jumlah satuan.
    qty: z.number().int("Jumlah harus bilangan bulat.").positive("Jumlah harus lebih dari 0.").max(10000, "Jumlah terlalu besar.").optional(),
    // Item per-ukuran (melon) mode "butir": jumlah buah, dikonversi ke kg di server.
    butirDiminta: z.number().int("Jumlah butir harus bilangan bulat.").positive("Jumlah butir harus lebih dari 0.").max(1000, "Jumlah terlalu besar.").optional(),
    // Item per-ukuran mode "kg": berat diminta langsung (kg).
    kgDiminta: z.number().positive("Berat harus lebih dari 0 kg.").max(1000, "Berat terlalu besar.").optional(),
  })
  .refine((v) => v.qty !== undefined || v.butirDiminta !== undefined || v.kgDiminta !== undefined, {
    message: "Jumlah item tidak valid.",
  });

const createOrderSchema = z.object({
  nama: z.string().trim().min(2, "Nama minimal 2 karakter").max(100, "Nama terlalu panjang"),
  wa: z.string().min(8, "Nomor WhatsApp tidak valid").refine(isPlausibleWa, "Nomor WhatsApp tidak valid"),
  alamat: z.string().max(500, "Alamat terlalu panjang").optional().or(z.literal("")),
  tanggalSlot: z.string().min(1, "Tanggal wajib dipilih"),
  // Jam kirim (driver) / jam ambil (ambil sendiri), format "HH:MM". Tidak dipakai untuk ekspedisi.
  jamKirim: z.string().max(5).optional(),
  metodeTerima: z.enum(["driver", "ambil_sendiri", "ekspedisi"]),
  items: z.array(cartItemSchema).min(1, "Keranjang kosong").max(100, "Terlalu banyak item dalam satu pesanan"),
  voucherKode: z.string().max(40).optional(),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

export type CreateOrderResult = { ok: true; orderId: string } | { ok: false; error: string };

const MAKS_HARI_KE_DEPAN = 60;

export async function createOrder(input: CreateOrderInput): Promise<CreateOrderResult> {
  const parsed = createOrderSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Data tidak valid" };
  }
  const data = parsed.data;
  const sessionCustomer = await getCurrentCustomer();
  if (!sessionCustomer) return { ok: false, error: "login_required" };

  if (!rateLimit(`order:${await clientIp()}`, 15, 10 * 60_000)) {
    return { ok: false, error: "Terlalu banyak percobaan. Coba lagi beberapa menit lagi." };
  }

  if (data.metodeTerima !== "ambil_sendiri" && !data.alamat?.trim()) {
    return { ok: false, error: "Alamat wajib diisi untuk metode driver/ekspedisi" };
  }

  const ids = data.items.map((i) => i.saleUnitId);
  if (new Set(ids).size !== ids.length) {
    return { ok: false, error: "Ada item yang sama di keranjang lebih dari sekali — muat ulang halaman lalu coba lagi." };
  }

  // Pakai UTC eksplisit — hindari geser satu hari kalau server jalan di timezone
  // beda dari WIB (mis. Vercel default UTC).
  const requestedDate = new Date(`${data.tanggalSlot}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.tanggalSlot) || Number.isNaN(requestedDate.getTime()) || requestedDate.toISOString().slice(0, 10) !== data.tanggalSlot) {
    return { ok: false, error: "Tanggal kirim tidak valid" };
  }
  const todayStr = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" }); // YYYY-MM-DD
  const today = new Date(`${todayStr}T00:00:00Z`);
  if (requestedDate < today) {
    return { ok: false, error: "Tanggal kirim tidak boleh sebelum hari ini" };
  }
  if (requestedDate.getTime() - today.getTime() > MAKS_HARI_KE_DEPAN * 24 * 3600_000) {
    return { ok: false, error: `Tanggal kirim maksimal ${MAKS_HARI_KE_DEPAN} hari dari sekarang` };
  }

  // Tidak ada cut-off maupun batas kapasitas (keputusan 2026-10-12). Pelanggan memilih tanggal dan (untuk driver /
  // ambil sendiri) jam yang dibutuhkan; sales yang mengonfirmasi ketersediaannya.
  let jamKirim = JAM_SLOT_KOSONG;
  if (data.metodeTerima !== "ekspedisi") {
    if (!data.jamKirim) {
      return { ok: false, error: data.metodeTerima === "ambil_sendiri" ? "Pilih jam ambil yang dibutuhkan" : "Pilih jam kirim yang dibutuhkan" };
    }
    if (!isValidJamKirim(data.jamKirim)) return { ok: false, error: "Jam yang dipilih tidak valid" };
    if (data.tanggalSlot === todayStr && data.jamKirim <= jamSekarangWib()) {
      return { ok: false, error: "Jam yang dipilih sudah lewat — pilih jam yang lebih akhir atau ganti tanggal" };
    }
    jamKirim = data.jamKirim;
  }

  // Identitas pesanan selalu diambil dari sesi pelanggan, bukan dari nomor/ID yang dikirim browser.
  try {
    // Data produk dibaca SEBELUM transaksi dibuka: hanya bacaan (harga, status, perkiraan stok untuk pesan yang ramah),
    // jadi tidak perlu ikut menahan transaksi. Yang menentukan stok cukup atau tidak tetap UPDATE atomik di dalamnya.
    const saleUnits = await db.saleUnit.findMany({
      where: { id: { in: ids } },
      include: { product: { include: { stock: true } }, stock: true, stokUnit: { include: { stock: true } } },
    });

    const created = await db.$transaction(async (tx) => {
      const orderItemsData: {
        saleUnitId: string;
        qty: number;
        butirDiminta: number | null;
        hargaSaatPesan: number;
      }[] = [];

      for (const item of data.items) {
        const unit = saleUnits.find((u) => u.id === item.saleUnitId);
        if (!unit) throw new OrderError("Salah satu item di keranjang sudah tidak tersedia.");

        if (unit.ukuran) {
          // Item per-ukuran (mis. melon per size): qty (kg) dihitung ulang di server —
          // jangan pernah percaya konversi butir->kg dari client. Harga finalnya juga
          // baru pasti setelah sales timbang berat aktual (OrderItem.beratAktual),
          // jadi tidak ikut dijumlah ke subtotal di sini.
          let qtyKg: number;
          let butirDiminta: number | null = null;

          if (item.kgDiminta !== undefined) {
            const minKg = melonSizeMinKg(unit.ukuran) ?? 0;
            if (item.kgDiminta < minKg) {
              throw new OrderError(`Minimal pembelian "${unit.product.nama} · ${unit.ukuran}" adalah ${minKg} kg.`);
            }
            qtyKg = Math.round(item.kgDiminta * 100) / 100;
          } else if (item.butirDiminta !== undefined) {
            const avgKg = melonSizeAvgKg(unit.ukuran) ?? 0;
            qtyKg = Math.round(item.butirDiminta * avgKg * 100) / 100;
            butirDiminta = item.butirDiminta;
          } else {
            throw new OrderError(`Pilih mode butir atau kg untuk "${unit.product.nama} · ${unit.ukuran}".`);
          }

          const kolam = (unit.stokUnit ?? unit).stock; // tingkat harga Perfect berbagi satu kolam stok
          const tersedia = Number(kolam?.jumlah ?? 0) - Number(kolam?.ditahan ?? 0);
          if (unit.product.status !== "aktif" || tersedia < qtyKg) {
            throw new OrderError(`Stok "${unit.product.nama} · ${unit.ukuran}" tidak mencukupi — sisa ${Math.max(tersedia, 0)} kg.`);
          }

          orderItemsData.push({ saleUnitId: unit.id, qty: qtyKg, butirDiminta, hargaSaatPesan: Number(unit.harga) });
        } else {
          if (item.qty === undefined) throw new OrderError(`Jumlah untuk "${unit.product.nama}" tidak valid.`);
          if (item.qty < unit.minOrder) {
            throw new OrderError(`Minimal order "${unit.product.nama}" adalah ${unit.minOrder} ${unit.satuan}.`);
          }
          const stok = usesUnitStock(unit) ? (unit.stokUnit ?? unit).stock : unit.product.stock;
          const tersedia = Number(stok?.jumlah ?? 0) - Number(stok?.ditahan ?? 0);
          if (unit.product.status !== "aktif" || tersedia < item.qty) {
            throw new OrderError(`Stok "${unit.product.nama}" tidak mencukupi — sisa ${Math.max(tersedia, 0)} ${unit.satuan}.`);
          }
          orderItemsData.push({ saleUnitId: unit.id, qty: item.qty, butirDiminta: null, hargaSaatPesan: Number(unit.harga) });
        }
      }

      const subtotal = orderItemsData.reduce((sum, i) => {
        const unit = saleUnits.find((u) => u.id === i.saleUnitId)!;
        return unit.ukuran ? sum : sum + i.hargaSaatPesan * i.qty;
      }, 0);

      let diskon = 0;
      let voucherId: string | null = null;
      if (data.voucherKode?.trim()) {
        // Kunci baris voucher sampai transaksi selesai: dua pesanan bersamaan dengan voucher berkuota
        // terakhir diproses bergantian, jadi pengecekan kuota di bawah akurat.
        const kodeVoucher = data.voucherKode.trim().toUpperCase();
        await tx.$queryRaw`SELECT "id" FROM "vouchers" WHERE "kode" = ${kodeVoucher} FOR UPDATE`;
        const voucherCheck = await resolveVoucherDiscount(tx, kodeVoucher, subtotal);
        if (!voucherCheck.ok) throw new OrderError(voucherCheck.error);
        diskon = voucherCheck.diskon;
        voucherId = voucherCheck.voucherId;
      }

      const customerByWa = await findCustomerByWa(tx, data.wa);
      if (customerByWa && customerByWa.id !== sessionCustomer.id) {
        throw new OrderError("Nomor WhatsApp ini sudah terhubung ke akun lain. Silakan gunakan nomor pada profil akunmu.");
      }
      const customer = await tx.customer.update({
        where: { id: sessionCustomer.id },
        data: {
          nama: data.nama,
          wa: waForStorage(data.wa),
          ...(data.alamat?.trim() ? { alamat: data.alamat.trim() } : {}),
        },
      });

      const order = await tx.order.create({
        data: {
          customerId: customer.id,
          status: "menunggu_konfirmasi",
          subtotal,
          diskon,
          total: subtotal - diskon,
          tanggalSlot: requestedDate,
          jamSlot: jamKirim,
          metodeTerima: data.metodeTerima,
          // Alamat disalin ke pesanan: pelanggan bisa mengubah alamat profilnya / memesan lagi ke alamat lain
          // sebelum pesanan ini sampai, dan pesanan ini tetap harus diantar ke alamat saat ia dibuat.
          alamatKirim: data.metodeTerima === "ambil_sendiri" ? null : data.alamat?.trim() || null,
          items: { create: orderItemsData },
        },
      });

      if (voucherId) {
        await tx.voucherUsage.create({ data: { voucherId, orderId: order.id } });
      }

      // Tahan stok dengan UPDATE bersyarat (atomik) — pengecekan di atas hanya untuk pesan yang ramah;
      // yang menentukan adalah update ini, jadi dua pembeli bersamaan tidak bisa sama-sama menahan stok terakhir.
      // Diurutkan supaya dua transaksi yang menyentuh baris stok yang sama tidak saling mengunci.
      const urutTahan = [...orderItemsData]
        .map((item) => ({ item, unit: saleUnits.find((u) => u.id === item.saleUnitId)! }))
        .sort((a, b) => stockKey(a.unit).localeCompare(stockKey(b.unit)));
      for (const { item, unit } of urutTahan) {
        const berhasil = await reserveStock(tx, unit, item.qty);
        if (!berhasil) {
          throw new OrderError(`Stok "${unit.product.nama}" baru saja diambil pelanggan lain — kurangi jumlahnya atau coba lagi.`);
        }
      }

      await tx.actionLog.create({
        data: {
          entitas: "order",
          entitasId: order.id,
          aksi: "pesanan_dibuat",
          nilaiBaru: { status: "menunggu_konfirmasi", subtotal },
        },
      });

      const perluTimbangCount = orderItemsData.filter((i) => saleUnits.find((u) => u.id === i.saleUnitId)!.ukuran).length;

      return { id: order.id, subtotal, itemCount: orderItemsData.length, perluTimbangCount };
    });

    // Notifikasi admin (WhatsApp dan/atau email, sesuai yang disetel) — gagal kirim tidak membatalkan pesanan.
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const timbangNote = created.perluTimbangCount > 0 ? `\n(${created.perluTimbangCount} item menunggu ditimbang — subtotal belum final)` : "";
    await notifyAdmin({
      subject: `Pesanan baru dari ${data.nama}`,
      text: `Pesanan baru dari ${data.nama} (${data.wa})\n${created.itemCount} item · subtotal ${formatRupiah(created.subtotal)}${timbangNote}\nDibutuhkan: ${data.tanggalSlot}${jamKirim ? ` jam ${jamKirim}` : ""}\nKonfirmasi di: ${appUrl}/admin/pesanan/${created.id}`,
    });

    return { ok: true, orderId: created.id };
  } catch (err) {
    if (err instanceof OrderError) return { ok: false, error: err.message };
    console.error("[create-order]", err);
    return { ok: false, error: "Gagal membuat pesanan, coba lagi." };
  }
}

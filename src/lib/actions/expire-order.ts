"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentStaff } from "@/lib/auth";
import { sendWhatsApp } from "@/lib/whatsapp";
import { cancelOrderInTx } from "@/lib/order-cancel";

const schema = z.object({ orderId: z.string().uuid() });

/**
 * Batalkan manual pesanan yang belum dibayar (BR-04) — dipakai admin saat
 * pelanggan tidak ada kabar lebih lanjut, sebagai pengganti auto-expire cron.
 */
export async function expireOrderManually(input: z.infer<typeof schema>) {
  const staff = await getCurrentStaff();
  if (!staff) return { ok: false as const, error: "Sesi login habis, silakan masuk lagi." };

  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: "Data tidak valid." };
  const { orderId } = parsed.data;

  const order = await db.order.findUnique({
    where: { id: orderId },
    include: { items: { include: { saleUnit: true } }, customer: true, payments: true },
  });
  if (!order) return { ok: false as const, error: "Pesanan tidak ditemukan." };
  if (order.status !== "menunggu_bayar") {
    return { ok: false as const, error: "Hanya pesanan berstatus 'menunggu bayar' yang bisa ditandai kedaluwarsa." };
  }
  if (order.payments.some((p) => p.status === "pending")) {
    return { ok: false as const, error: "Pelanggan sudah upload bukti transfer — verifikasi atau tolak bukti itu dulu." };
  }

  const done = await db.$transaction((tx) =>
    cancelOrderInTx(tx, order, {
      aksi: "kedaluwarsa_manual",
      alasan: "Ditandai kedaluwarsa manual oleh admin",
      actorId: staff.id,
      statusBaru: "kedaluwarsa",
    }),
  );
  if (!done) return { ok: false as const, error: "Status pesanan baru saja berubah — muat ulang halaman." };

  revalidatePath("/admin");
  revalidatePath("/admin/pesanan");
  revalidatePath(`/admin/pesanan/${orderId}`);
  revalidatePath(`/store/pesanan/${orderId}`);

  await sendWhatsApp(
    order.customer.wa,
    `Halo ${order.customer.nama}, pesanan Farmhill Store kamu ditandai kedaluwarsa karena belum ada pembayaran. Stok sudah dilepas — silakan pesan ulang kalau masih berminat.`
  );

  return { ok: true as const };
}

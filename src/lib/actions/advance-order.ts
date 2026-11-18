"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { stockUnitId } from "@/lib/stock-target";
import { commitStock } from "@/lib/stock-ops";
import { getCurrentStaff } from "@/lib/auth";
import { sendWhatsApp } from "@/lib/whatsapp";

const TRANSITIONS = {
  diproses: { to: "dikirim", pesan: "Pesananmu di Farmhill Store sudah dikirim / siap diambil sesuai tanggal yang dipilih." },
  dikirim: { to: "selesai", pesan: "Pesananmu di Farmhill Store sudah selesai. Terima kasih sudah belanja buah segar!" },
} as const;

const schema = z.object({ orderId: z.string().uuid() });

/** Majukan status pesanan satu tahap (diproses -> dikirim -> selesai). */
export async function advanceOrderStatus(input: z.infer<typeof schema>) {
  const staff = await getCurrentStaff();
  if (!staff) return { ok: false as const, error: "Sesi login habis, silakan masuk lagi." };

  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: "Data tidak valid." };

  const order = await db.order.findUnique({
    where: { id: parsed.data.orderId },
    include: { customer: true, items: { include: { saleUnit: true } } },
  });
  if (!order) return { ok: false as const, error: "Pesanan tidak ditemukan." };

  const transition = TRANSITIONS[order.status as keyof typeof TRANSITIONS];
  if (!transition) return { ok: false as const, error: "Status pesanan ini tidak bisa dimajukan dari sini." };

  // Update bersyarat status: kalau dua klik / dua perangkat memajukan pesanan yang sama bersamaan, hanya satu yang
  // berhasil — tanpa ini stok bisa terpotong dua kali dan riwayat "terjual" tercatat ganda.
  const advanced = await db.$transaction(async (tx) => {
    const moved = await tx.order.updateMany({ where: { id: order.id, status: order.status }, data: { status: transition.to } });
    if (moved.count === 0) return false;

    // Barang beneran keluar gudang di transisi diproses -> dikirim — lepas hold
    // (ditahan) dan kurangi stok permanen (jumlah) sekaligus, plus catat StockMovement
    // "terjual" biar bisa ditelusuri. Sebelum ini, jumlah tidak pernah dikurangi
    // waktu order selesai — cuma ditahan yang naik/turun.
    if (order.status === "diproses" && transition.to === "dikirim") {
      for (const item of order.items) {
        const qtyActual = Number(item.beratAktual ?? item.qty);
        // Tahanan dilepas tanpa pernah negatif; jumlah dikurangi sebesar berat/jumlah aktual (sesuai ledger).
        await commitStock(tx, item.saleUnit, Number(item.qty), qtyActual);
        await tx.stockMovement.create({
          data: {
            productId: item.saleUnit.productId,
            saleUnitId: stockUnitId(item.saleUnit),
            orderId: order.id,
            jenis: "terjual",
            perubahan: -qtyActual,
          },
        });
      }
    }

    await tx.actionLog.create({
      data: {
        entitas: "order",
        entitasId: order.id,
        actorId: staff.id,
        aksi: "status_dimajukan",
        nilaiLama: { status: order.status },
        nilaiBaru: { status: transition.to },
      },
    });
    return true;
  });
  if (!advanced) return { ok: false as const, error: "Status pesanan baru saja berubah — muat ulang halaman." };

  revalidatePath("/admin/pesanan");
  revalidatePath(`/admin/pesanan/${order.id}`);
  revalidatePath(`/store/pesanan/${order.id}`);

  await sendWhatsApp(order.customer.wa, `Halo ${order.customer.nama}, ${transition.pesan}`);

  return { ok: true as const };
}

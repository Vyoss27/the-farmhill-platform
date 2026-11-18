import type { Prisma } from "@prisma/client";
import { releaseStock } from "@/lib/stock-ops";

export const ALASAN_BATAL = {
  size_habis: "Size yang dipilih tidak tersedia",
  stok_tidak_cukup: "Stok tidak mencukupi",
  diminta_customer: "Diminta oleh pelanggan",
  lainnya: "Lainnya",
} as const;

export type AlasanBatalKode = keyof typeof ALASAN_BATAL;

export type OrderForCancel = Prisma.OrderGetPayload<{
  include: { items: { include: { saleUnit: true } }; customer: true };
}>;

/**
 * Akhiri pesanan yang belum dibayar di dalam transaksi: status -> dibatalkan (keputusan tim / pelanggan)
 * atau kedaluwarsa (lewat batas bayar), lepas stok yang ditahan, kembalikan kuota voucher, tulis ActionLog.
 * Dipakai tombol manual admin dan cron otomatis.
 * Mengembalikan false kalau status pesanan sudah berubah di antara pembacaan dan transaksi
 * (mis. dikonfirmasi, dibayar, atau dibatalkan orang lain) — dalam kasus itu tidak ada yang diubah.
 */
export async function cancelOrderInTx(
  tx: Prisma.TransactionClient,
  order: OrderForCancel,
  opts: { aksi: string; alasan: string; actorId: string | null; statusBaru?: "dibatalkan" | "kedaluwarsa" },
) {
  const statusBaru = opts.statusBaru ?? "dibatalkan";
  const updated = await tx.order.updateMany({
    where: { id: order.id, status: order.status },
    data: { status: statusBaru },
  });
  if (updated.count === 0) return false;

  for (const item of order.items) {
    // Pelepasan tidak pernah membuat ditahan jadi negatif kalau tahanannya sudah pernah dibersihkan.
    await releaseStock(tx, item.saleUnit, Number(item.qty));
  }

  await tx.voucherUsage.deleteMany({ where: { orderId: order.id } });

  await tx.actionLog.create({
    data: {
      entitas: "order",
      entitasId: order.id,
      actorId: opts.actorId,
      aksi: opts.aksi,
      nilaiLama: { status: order.status },
      nilaiBaru: { status: statusBaru, alasan: opts.alasan },
    },
  });
  return true;
}

export function pesanBatalWa(nama: string, alasan: string) {
  return `Halo ${nama}, mohon maaf pesanan Farmhill Store kamu kami batalkan.\nAlasan: ${alasan}.\nStok sudah dilepas — silakan pesan ulang atau hubungi kami kalau butuh bantuan.`;
}

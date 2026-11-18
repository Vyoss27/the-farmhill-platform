import type { Prisma, PrismaClient } from "@prisma/client";

type DbClient = PrismaClient | Prisma.TransactionClient;

export type VoucherCheckResult =
  | { ok: true; voucherId: string; kode: string; diskon: number }
  | { ok: false; error: string };

/**
 * Validasi kode voucher terhadap subtotal saat ini & hitung nominal diskonnya.
 * Dipakai baik untuk preview di checkout (client belum tentu order valid)
 * maupun sebagai pengecekan otoritatif di dalam transaksi createOrder —
 * jangan pernah percaya diskon yang dihitung di client.
 */
export async function resolveVoucherDiscount(db: DbClient, kodeInput: string, subtotal: number): Promise<VoucherCheckResult> {
  const kode = kodeInput.trim().toUpperCase();
  if (!kode) return { ok: false, error: "Kode voucher kosong." };

  const voucher = await db.voucher.findUnique({ where: { kode } });
  if (!voucher) return { ok: false, error: "Kode voucher tidak ditemukan." };

  // Tanggal mulai/berakhir tersimpan sebagai DATE (00:00 UTC). Bandingkan dengan "hari ini di WIB" yang juga
  // diwakili 00:00 UTC — dengan begitu voucher berlaku penuh dari awal sampai akhir hari terakhirnya (WIB),
  // bukan putus tepat tengah malam UTC (jam 07.00 WIB).
  const todayWib = new Date(`${new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" })}T00:00:00Z`);
  if (voucher.mulai && todayWib < voucher.mulai) {
    return { ok: false, error: "Voucher ini belum mulai berlaku." };
  }
  if (voucher.berakhir && todayWib > voucher.berakhir) {
    return { ok: false, error: "Voucher ini sudah berakhir." };
  }

  if (voucher.minimalBelanja && subtotal < Number(voucher.minimalBelanja)) {
    return { ok: false, error: `Minimal belanja untuk voucher ini Rp${Number(voucher.minimalBelanja).toLocaleString("id-ID")}.` };
  }

  if (voucher.kuota !== null) {
    const usageCount = await db.voucherUsage.count({ where: { voucherId: voucher.id } });
    if (usageCount >= voucher.kuota) {
      return { ok: false, error: "Kuota voucher ini sudah habis." };
    }
  }

  const diskon = computeVoucherDiskon(voucher.tipe, Number(voucher.nilai), subtotal);

  return { ok: true, voucherId: voucher.id, kode: voucher.kode, diskon };
}

/** Nominal diskon voucher untuk subtotal tertentu — tidak pernah melebihi subtotal. */
export function computeVoucherDiskon(tipe: "nominal" | "persen", nilai: number, subtotal: number): number {
  const raw = tipe === "persen" ? (subtotal * nilai) / 100 : nilai;
  return Math.max(0, Math.min(Math.round(raw), Math.round(subtotal)));
}

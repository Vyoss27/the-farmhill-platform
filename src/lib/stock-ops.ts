import type { Prisma } from "@prisma/client";
import { stockUnitId, usesUnitStock } from "@/lib/stock-target";

/**
 * Operasi stok yang aman terhadap pesanan bersamaan. Semua dikerjakan dengan satu UPDATE bersyarat di
 * database (bukan "baca lalu tulis" di JavaScript), supaya dua pembeli yang checkout bersamaan tidak bisa
 * sama-sama menahan stok terakhir.
 */

type UnitLike = { id: string; productId: string; ukuran: string | null; grade: string | null; stokUnitId: string | null };

/** Kunci baris stok yang disentuh sebuah unit — dipakai mengurutkan supaya transaksi tidak saling kunci (deadlock). */
export function stockKey(unit: UnitLike): string {
  return usesUnitStock(unit) ? `u:${stockUnitId(unit)}` : `p:${unit.productId}`;
}

/** Tahan stok (ditahan += qty) hanya kalau stok tersedia (jumlah - ditahan) cukup. Mengembalikan false kalau tidak cukup. */
export async function reserveStock(tx: Prisma.TransactionClient, unit: UnitLike, qty: number): Promise<boolean> {
  const affected = usesUnitStock(unit)
    ? await tx.$executeRaw`UPDATE "sale_unit_stock" SET "ditahan" = "ditahan" + CAST(${qty} AS numeric) WHERE "sale_unit_id" = CAST(${stockUnitId(unit)} AS uuid) AND ("jumlah" - "ditahan") >= CAST(${qty} AS numeric)`
    : await tx.$executeRaw`UPDATE "stock" SET "ditahan" = "ditahan" + CAST(${qty} AS numeric) WHERE "product_id" = CAST(${unit.productId} AS uuid) AND ("jumlah" - "ditahan") >= CAST(${qty} AS numeric)`;
  return affected > 0;
}

/** Lepas stok yang ditahan (ditahan -= qty), tidak pernah sampai negatif. */
export async function releaseStock(tx: Prisma.TransactionClient, unit: UnitLike, qty: number): Promise<void> {
  if (usesUnitStock(unit)) {
    await tx.$executeRaw`UPDATE "sale_unit_stock" SET "ditahan" = GREATEST("ditahan" - CAST(${qty} AS numeric), 0) WHERE "sale_unit_id" = CAST(${stockUnitId(unit)} AS uuid)`;
  } else {
    await tx.$executeRaw`UPDATE "stock" SET "ditahan" = GREATEST("ditahan" - CAST(${qty} AS numeric), 0) WHERE "product_id" = CAST(${unit.productId} AS uuid)`;
  }
}

/** Barang keluar gudang: lepas tahanan (tidak negatif) dan kurangi stok permanen sebesar berat/jumlah aktual. */
export async function commitStock(tx: Prisma.TransactionClient, unit: UnitLike, holdQty: number, actualQty: number): Promise<void> {
  if (usesUnitStock(unit)) {
    await tx.$executeRaw`UPDATE "sale_unit_stock" SET "ditahan" = GREATEST("ditahan" - CAST(${holdQty} AS numeric), 0), "jumlah" = "jumlah" - CAST(${actualQty} AS numeric) WHERE "sale_unit_id" = CAST(${stockUnitId(unit)} AS uuid)`;
  } else {
    await tx.$executeRaw`UPDATE "stock" SET "ditahan" = GREATEST("ditahan" - CAST(${holdQty} AS numeric), 0), "jumlah" = "jumlah" - CAST(${actualQty} AS numeric) WHERE "product_id" = CAST(${unit.productId} AS uuid)`;
  }
}

/** Keluarkan stok manual (waste / koreksi turun) hanya kalau stok tersedia cukup. false = tidak cukup. */
export async function takeStockIfAvailable(
  tx: Prisma.TransactionClient,
  target: { saleUnitId: string } | { productId: string },
  qty: number,
): Promise<boolean> {
  const affected =
    "saleUnitId" in target
      ? await tx.$executeRaw`UPDATE "sale_unit_stock" SET "jumlah" = "jumlah" - CAST(${qty} AS numeric) WHERE "sale_unit_id" = CAST(${target.saleUnitId} AS uuid) AND ("jumlah" - "ditahan") >= CAST(${qty} AS numeric)`
      : await tx.$executeRaw`UPDATE "stock" SET "jumlah" = "jumlah" - CAST(${qty} AS numeric) WHERE "product_id" = CAST(${target.productId} AS uuid) AND ("jumlah" - "ditahan") >= CAST(${qty} AS numeric)`;
  return affected > 0;
}

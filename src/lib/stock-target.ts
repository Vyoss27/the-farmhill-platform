/**
 * Stok mana yang dipakai sebuah SaleUnit waktu dipesan/ditahan/dikurangi.
 *
 * - Unit melon (ber-size, Perfect, maupun Imperfect) -> `SaleUnitStock` milik unit itu
 *   (atau milik kolam stoknya, lihat stockUnitId di bawah).
 * - Selain itu -> `Stock` agregat produk (buah impor, minuman, paket, melon Outspec, dst).
 */
export function usesUnitStock(unit: { ukuran: string | null; grade: string | null }) {
  return !!unit.ukuran || unit.grade === "imperfect" || unit.grade === "perfect";
}

/**
 * Id SaleUnit yang benar-benar menyimpan stok untuk unit ini. Tingkat harga size melon Perfect
 * (Standar / +8rb / +16rb per kg) berbagi satu kolam stok — mereka menunjuk SaleUnit Perfect tanpa
 * size lewat `stokUnitId`; unit lain menyimpan stoknya sendiri.
 */
export function stockUnitId(unit: { id: string; stokUnitId: string | null }) {
  return unit.stokUnitId ?? unit.id;
}

type StockRow = { jumlah: unknown; ditahan: unknown } | null | undefined;
type ProductForStock = {
  stock?: StockRow;
  saleUnits: { id: string; ukuran: string | null; grade: string | null; stokUnitId: string | null; stock?: StockRow }[];
};

function avail(s: StockRow) {
  return Math.max(0, Number(s?.jumlah ?? 0) - Number(s?.ditahan ?? 0));
}

/**
 * Total stok sebuah produk dari sudut pandang gudang: kalau produk memakai stok per-unit (melon), jumlahkan
 * tiap KOLAM stok sekali; kalau tidak, pakai Stock agregat produk. Dipakai tabel stok admin dan notifikasi waitlist.
 */
export function productStockTotals(p: ProductForStock) {
  const byId = new Map(p.saleUnits.map((u) => [u.id, u]));
  const poolIds = new Set(p.saleUnits.filter(usesUnitStock).map((u) => stockUnitId(u)));
  if (poolIds.size === 0) {
    const jumlah = Number(p.stock?.jumlah ?? 0);
    const ditahan = Number(p.stock?.ditahan ?? 0);
    return { jumlah, ditahan, tersedia: avail(p.stock) };
  }
  let jumlah = 0;
  let ditahan = 0;
  let tersedia = 0;
  for (const id of poolIds) {
    const s = byId.get(id)?.stock;
    jumlah += Number(s?.jumlah ?? 0);
    ditahan += Number(s?.ditahan ?? 0);
    tersedia += avail(s);
  }
  return { jumlah, ditahan, tersedia };
}

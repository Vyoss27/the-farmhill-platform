/**
 * Hari kalender di WIB (UTC+7, tanpa DST). Sebelumnya batas hari dihitung sebagai "00:00 UTC" — itu jam 07.00 WIB,
 * jadi pesanan yang masuk antara 00.00-07.00 WIB tercatat di hari sebelumnya pada dashboard & laporan.
 */

/** Tanggal hari ini di WIB sebagai "YYYY-MM-DD". */
export function jakartaTodayStr(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
}

/** Tanggal kalender WIB `daysAgo` hari lalu, diwakili 00:00 UTC (untuk label & kolom DATE). */
export function jakartaDateAgo(daysAgo: number): Date {
  const base = new Date(`${jakartaTodayStr()}T00:00:00Z`);
  base.setUTCDate(base.getUTCDate() - daysAgo);
  return base;
}

/** [start, end) untuk hari WIB `daysAgo` hari lalu — dipakai untuk filter `createdAt`. */
export function jakartaDayRange(daysAgo: number) {
  const label = jakartaDateAgo(daysAgo);
  const start = new Date(`${label.toISOString().slice(0, 10)}T00:00:00+07:00`);
  const end = new Date(start.getTime() + 24 * 3600_000);
  return { start, end, label };
}

/** Kunci "YYYY-MM-DD" hari WIB dari sebuah waktu — untuk mengelompokkan pesanan per hari. */
export function jakartaDayKey(d: Date): string {
  return new Date(d.getTime() + 7 * 3600_000).toISOString().slice(0, 10);
}

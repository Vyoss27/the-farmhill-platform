/**
 * Helper nomor WhatsApp. Pelanggan mengetik nomor dengan format bebas ("0812-3456-7890", "+62 812...",
 * "62812...", "812..."), jadi semua pencarian/penyimpanan lewat sini supaya satu orang tidak terpecah jadi
 * beberapa baris Customer.
 */

/** Bentuk kanonik untuk DISIMPAN: hanya digit, format lokal (08xxxxxxxxxx). */
export function canonicalWa(raw: string): string {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("62")) d = `0${d.slice(2)}`;
  else if (d.startsWith("8")) d = `0${d}`;
  return d;
}

/** Nomor masuk akal: 9-15 digit setelah dinormalisasi. */
export function isPlausibleWa(raw: string): boolean {
  return /^\d{9,15}$/.test(canonicalWa(raw));
}

/** Format internasional tanpa "+" (62812...) — untuk link wa.me dan gateway WhatsApp. */
export function waIntl(raw: string): string {
  const c = canonicalWa(raw);
  return c.startsWith("0") ? `62${c.slice(1)}` : c;
}

/** Semua bentuk yang mungkin sudah tersimpan di database untuk nomor yang sama (data lama tidak seragam). */
export function waVariants(raw: string): string[] {
  const c = canonicalWa(raw);
  const rest = c.startsWith("0") ? c.slice(1) : c;
  return Array.from(new Set([raw.trim(), c, `62${rest}`, `+62${rest}`, rest].filter(Boolean)));
}

/** Link wa.me ke sebuah nomor (opsional dengan teks awal). */
export function waLink(raw: string, text?: string): string {
  const base = `https://wa.me/${waIntl(raw)}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

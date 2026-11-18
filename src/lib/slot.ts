/**
 * Sejak 2026-10-12 pelanggan hanya memilih TANGGAL kirim — tidak ada pilihan jam, cut-off, atau batas
 * kapasitas. Kolom `orders.jam_slot` dipertahankan: pesanan baru menyimpannya kosong, pesanan lama
 * tetap punya jamnya ("09:00-12:00" / "15:00-18:00").
 */
export const JAM_SLOT_KOSONG = "";

/**
 * Sejak 2026-11-12 pelanggan juga memilih JAM kirim (driver) / jam ambil (ambil sendiri) saat checkout — jam itu
 * disimpan di kolom `jam_slot` dalam format "HH:MM" (mis. "14:30") dan otomatis tampil di semua tempat yang
 * memakai tanggalDenganJam / jamSlotLabel (admin, invoice, halaman pesanan). Bukan slot dengan kapasitas:
 * hanya permintaan waktu dari pelanggan yang dikonfirmasi sales.
 * Ubah JAM_KIRIM_MULAI / JAM_KIRIM_SELESAI di bawah kalau jam operasional berubah.
 */
export const JAM_KIRIM_MULAI = 7; // jam pertama yang bisa dipilih (07:00)
export const JAM_KIRIM_SELESAI = 20; // jam terakhir yang bisa dipilih (20:00)

/** Pilihan jam tiap 30 menit: ["07:00", "07:30", ..., "20:00"]. */
export const JAM_KIRIM_PILIHAN: string[] = (() => {
  const hasil: string[] = [];
  for (let h = JAM_KIRIM_MULAI; h <= JAM_KIRIM_SELESAI; h++) {
    hasil.push(`${String(h).padStart(2, "0")}:00`);
    if (h < JAM_KIRIM_SELESAI) hasil.push(`${String(h).padStart(2, "0")}:30`);
  }
  return hasil;
})();

export function isValidJamKirim(jam: string) {
  return JAM_KIRIM_PILIHAN.includes(jam);
}

/** Jam sekarang di WIB sebagai "HH:MM" — dibandingkan sebagai teks dengan jam pilihan. */
export function jamSekarangWib() {
  return new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
}

/** Jam kirim kalau memang ada (pesanan lama); null untuk pesanan baru. */
export function jamSlotLabel(jam: string | null | undefined) {
  return jam && /\d/.test(jam) ? jam : null;
}

/** "12 Okt 2026" atau "12 Okt 2026 · 09:00-12:00" — jam hanya ditulis kalau ada. */
export function tanggalDenganJam(tanggal: string, jam: string | null | undefined) {
  const j = jamSlotLabel(jam);
  return j ? `${tanggal} · ${j}` : tanggal;
}

/** Label & warna status pesanan untuk pelanggan — dipakai di daftar riwayat akun. */
export const STATUS_TONE: Record<string, { label: string; bg: string; fg: string }> = {
  menunggu_konfirmasi: { label: "Menunggu konfirmasi", bg: "var(--status-accent-bg)", fg: "var(--status-accent-fg)" },
  menunggu_bayar: { label: "Menunggu bayar", bg: "var(--status-accent-bg)", fg: "var(--status-accent-fg)" },
  diproses: { label: "Diproses", bg: "var(--status-info-bg)", fg: "var(--status-info-fg)" },
  dikirim: { label: "Dikirim", bg: "var(--status-info-bg)", fg: "var(--status-info-fg)" },
  selesai: { label: "Selesai", bg: "var(--status-success-bg)", fg: "var(--status-success-fg)" },
  dibatalkan: { label: "Dibatalkan", bg: "var(--status-neutral-bg)", fg: "var(--status-neutral-fg)" },
  kedaluwarsa: { label: "Kedaluwarsa", bg: "var(--status-danger-bg)", fg: "var(--status-danger-fg)" },
};

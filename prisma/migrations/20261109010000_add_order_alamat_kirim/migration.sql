-- Alamat pengiriman disalin ke pesanan (tidak lagi ikut berubah saat profil pelanggan diedit).
-- Kolom nullable: pesanan lama tetap memakai customers.alamat.
ALTER TABLE "orders" ADD COLUMN "alamat_kirim" TEXT;

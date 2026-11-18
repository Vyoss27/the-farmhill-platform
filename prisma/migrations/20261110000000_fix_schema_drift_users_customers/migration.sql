-- Melengkapi kolom yang ada di schema.prisma tetapi tidak pernah dibuatkan migrasinya
-- (database lama kemungkinan dibuat dengan `prisma db push`, sehingga database baru dari migrasi kekurangan kolom):
--   users.aktif       -> dipakai login staf (getCurrentStaff) & menonaktifkan staf
--   customers.email   -> dipakai akun pelanggan (daftar / masuk dengan email atau Google)
-- IF NOT EXISTS: aman dijalankan juga di database yang kolomnya sudah ada.
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "aktif" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "customers" ADD COLUMN IF NOT EXISTS "email" TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS "customers_email_key" ON "customers"("email");

-- Keamanan: aktifkan Row Level Security di semua tabel aplikasi.
--
-- Supabase membuka skema "public" lewat REST API (PostgREST) memakai anon key — kunci yang SENGAJA publik
-- (NEXT_PUBLIC_SUPABASE_ANON_KEY ikut terkirim ke browser). Tabel tanpa RLS bisa dibaca/ditulis siapa pun yang
-- memegang kunci itu: nomor WhatsApp & alamat pelanggan, pesanan, daftar staf, dst.
--
-- Aplikasi ini TIDAK memakai REST API Supabase untuk data (hanya Auth dan Storage); semua query lewat Prisma
-- dengan role `postgres` yang mem-bypass RLS. Jadi mengaktifkan RLS TANPA policy = menutup akses anon/authenticated
-- sepenuhnya tanpa mengubah perilaku aplikasi.
ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "customers" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "products" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "product_photos" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "sale_units" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "sale_unit_stock" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "stock_batches" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "stock" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "stock_movements" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "slot_settings" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "store_settings" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "orders" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "order_items" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "payments" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "shipments" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "vouchers" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "voucher_usage" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "waitlist" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "action_logs" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "_prisma_migrations" ENABLE ROW LEVEL SECURITY;

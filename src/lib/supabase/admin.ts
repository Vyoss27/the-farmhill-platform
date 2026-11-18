import { createClient } from "@supabase/supabase-js";

/**
 * Client service-role — bypass RLS. Hanya dipakai di server action/route
 * handler yang sudah memverifikasi izin (mis. upload foto produk oleh admin,
 * atau bukti pembayaran oleh pemilik pesanan). Jangan pernah diekspos ke client.
 */
export function createAdminClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
}

import { sendEmail } from "@/lib/email";

/**
 * Beri tahu admin lewat email (ADMIN_EMAIL + RESEND_API_KEY). Kalau belum disetel, notifikasi dilewati.
 * Tidak pernah melempar error — notifikasi gagal tidak boleh menggagalkan pesanan/pembayaran yang sudah tersimpan.
 */
export async function notifyAdmin(params: { subject: string; text: string }): Promise<void> {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) {
    console.log(`[notify-admin] ADMIN_EMAIL belum diisi — notifikasi dilewati: ${params.subject}`);
    return;
  }
  await sendEmail({ to: adminEmail, subject: params.subject, text: params.text });
}

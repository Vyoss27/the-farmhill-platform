/**
 * Kirim email lewat Resend (https://resend.com) memakai fetch biasa — tanpa dependensi tambahan.
 * Opsional: tanpa RESEND_API_KEY email tidak dikirim (hanya dicatat di log). Tidak pernah melempar error.
 */
export async function sendEmail(params: { to: string; subject: string; text: string }): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.log(`[email] RESEND_API_KEY belum diisi — email tidak dikirim. Subjek: ${params.subject}`);
    return { ok: false, skipped: true };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || "Farmhill Store <onboarding@resend.dev>",
        to: [params.to],
        subject: params.subject,
        text: params.text,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      console.error("[email] Gagal kirim:", res.status, body.slice(0, 300));
      return { ok: false, error: `HTTP ${res.status}` };
    }
    return { ok: true };
  } catch (err) {
    console.error("[email] Error:", err);
    return { ok: false, error: err instanceof Error ? err.message : "unknown" };
  }
}

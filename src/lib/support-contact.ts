import { waIntl } from "@/lib/wa";

/** Link WA langsung ke admin/sales — dipakai bottom nav "Chat CS", halaman Akun, dan /chat. */
export function getSupportWaHref(text?: string) {
  const adminWa = process.env.ADMIN_WHATSAPP_NUMBER;
  if (!adminWa) return null;
  const base = `https://wa.me/${waIntl(adminWa)}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

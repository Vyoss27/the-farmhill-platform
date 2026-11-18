import { db } from "@/lib/db";
import { sendWhatsApp } from "@/lib/whatsapp";
import { productStockTotals } from "@/lib/stock-target";

/**
 * Kabari pelanggan yang menekan "Kabari saya" begitu produknya punya stok lagi. Dipanggil setelah stok masuk
 * (form admin / sinkron sheet) atau status produk dibuka kembali. Tidak pernah melempar error — gagal kirim
 * tidak boleh menggagalkan pencatatan stok.
 */
export async function notifyWaitlistForProduct(productId: string): Promise<void> {
  try {
    const product = await db.product.findUnique({
      where: { id: productId },
      include: { stock: true, saleUnits: { include: { stock: true } } },
    });
    if (!product || product.status !== "aktif") return;
    if (productStockTotals(product).tersedia <= 0) return;

    const waiters = await db.waitlist.findMany({
      where: { productId, notifiedAt: null },
      include: { customer: true },
      take: 100,
    });
    if (waiters.length === 0) return;

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const notified: string[] = [];
    for (const w of waiters) {
      const result = await sendWhatsApp(
        w.customer.wa,
        `Halo ${w.customer.nama}, kabar baik! ${product.nama} sudah tersedia lagi di Farmhill Store.\nPesan sekarang sebelum kehabisan: ${appUrl}/store/produk/${product.id}`,
      );
      // WA gateway belum disetel (skipped) atau gagal -> jangan ditandai, biar dicoba lagi di stok masuk berikutnya.
      if (result.ok) notified.push(w.id);
    }
    if (notified.length > 0) {
      await db.waitlist.updateMany({ where: { id: { in: notified } }, data: { notifiedAt: new Date() } });
    }
  } catch (err) {
    console.error("[waitlist-notify]", productId, err);
  }
}

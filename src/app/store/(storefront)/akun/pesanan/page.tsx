import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { db } from "@/lib/db";
import { formatRupiah } from "@/lib/catalog";
import { STATUS_TONE } from "@/lib/order-status-tone";

export default async function AkunPesananPage() {
  const customer = await getCurrentCustomer();
  if (!customer) {
    return (
      <div className="mx-auto max-w-lg rounded-[var(--radius-card)] border border-[var(--border-default)] bg-[var(--surface-card)] p-6 text-center">
        <h1 className="font-serif text-[26px] font-semibold text-[var(--text-heading)]">Riwayat pesanan</h1>
        <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">Masuk atau buat akun terlebih dahulu untuk melihat riwayat dan status pesanan.</p>
        <Link href={`/store/login?next=${encodeURIComponent("/store/akun/pesanan")}`} className="mt-5 inline-flex h-10 items-center justify-center rounded-full bg-[var(--action-primary-bg)] px-5 text-sm font-semibold text-white">Masuk / Daftar</Link>
      </div>
    );
  }

  const orders = await db.order.findMany({
    where: { customerId: customer.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <Link href="/store/akun" className="inline-flex items-center gap-1.5 text-sm text-[var(--text-link)] hover:text-[var(--text-link-hover)]">
        <ArrowLeft size={16} strokeWidth={1.75} />
        Akun saya
      </Link>
      <h1 className="mt-3 font-serif text-[28px] font-semibold tracking-[-0.01em] text-[var(--text-heading)]">Riwayat pesanan</h1>
      <p className="mt-1.5 text-[15px] text-[var(--text-muted)]">Halo, {customer.nama}.</p>
      <div className="mt-5 flex flex-col gap-2.5">
        {orders.map((order) => {
          const tone = STATUS_TONE[order.status] ?? STATUS_TONE.menunggu_konfirmasi;
          return (
            <Link key={order.id} href={`/store/pesanan/${order.id}`} className="flex items-center justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--border-default)] bg-[var(--surface-card)] px-4 py-3.5 transition-colors hover:border-[var(--border-strong)]">
              <div>
                <p className="fh-numeric font-mono text-xs text-[var(--text-muted)]">{order.id.slice(0, 8).toUpperCase()}</p>
                <p className="mt-0.5 text-sm text-[var(--text-body)]">{order.items.length} item · <span className="fh-numeric font-semibold text-[var(--text-heading)]">{formatRupiah(Number(order.total))}</span></p>
              </div>
              <span className="rounded-[var(--radius-badge)] px-2.5 py-1 text-[11px] font-semibold" style={{ background: tone.bg, color: tone.fg }}>{tone.label}</span>
            </Link>
          );
        })}
        {orders.length === 0 && <p className="text-sm text-[var(--text-muted)]">Belum ada pesanan.</p>}
      </div>
    </div>
  );
}

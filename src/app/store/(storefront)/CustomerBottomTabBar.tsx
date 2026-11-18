"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, BadgePercent, Receipt, MessageCircle } from "lucide-react";

const TABS = [
  { href: "/store", label: "Beranda", icon: Home },
  { href: "/store/katalog", label: "Kategori", icon: LayoutGrid },
  { href: "/store/promo", label: "Promo", icon: BadgePercent },
  { href: "/store/akun/pesanan", label: "Pesanan", icon: Receipt },
] as const;

export default function CustomerBottomTabBar({ waHref }: { waHref: string | null }) {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 grid h-[72px] grid-cols-5 border-t border-[var(--border-default)] bg-[var(--surface-card)]/95 shadow-[0_-8px_24px_rgba(32,59,41,0.07)] backdrop-blur-xl md:hidden">
      {TABS.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`relative flex flex-col items-center justify-center gap-1 transition-colors ${
              active ? "font-semibold text-[var(--text-brand)]" : "text-[var(--text-muted)]"
            }`}
          >
            {active && <span className="absolute inset-x-5 top-2 h-1 rounded-full bg-[var(--surface-brand)]" />}
            <tab.icon size={20} strokeWidth={active ? 2 : 1.75} />
            <span className="text-[10.5px] font-medium">{tab.label}</span>
          </Link>
        );
      })}
      {waHref ? (
        <a
          href={waHref}
          target="_blank"
          rel="noreferrer"
          className="relative flex flex-col items-center justify-center gap-1 text-[var(--text-muted)] transition-colors hover:text-[var(--text-brand)]"
        >
          <MessageCircle size={20} strokeWidth={1.75} />
          <span className="text-[10.5px] font-medium">Chat CS</span>
        </a>
      ) : (
        <Link href="/store/chat" className="relative flex flex-col items-center justify-center gap-1 text-[var(--text-muted)] transition-colors hover:text-[var(--text-brand)]">
          <MessageCircle size={20} strokeWidth={1.75} />
          <span className="text-[10.5px] font-medium">Chat CS</span>
        </Link>
      )}
    </nav>
  );
}

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ThemeToggle from "@/components/theme/ThemeToggle";

/** Shared navigation for every customer authentication screen. */
export const metadata = {
  title: {
    default: "Masuk",
    template: "%s | The Farmhill Store",
  },
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[var(--surface-app)] text-[var(--text-body)]">
      <header className="relative z-30 flex h-16 items-center justify-between border-b border-[var(--border-default)] bg-[var(--surface-card)]/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-[13px] font-semibold text-[var(--text-body)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-brand)] sm:text-sm"
        >
          <ArrowLeft size={17} className="transition-transform group-hover:-translate-x-0.5" />
          <span>Kembali ke Website Utama</span>
        </Link>
        <ThemeToggle />
      </header>
      <div className="min-h-[calc(100svh-4rem)]">{children}</div>
    </div>
  );
}

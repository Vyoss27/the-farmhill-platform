import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, MapPin, Search, UserRound } from "lucide-react";
import { CartProvider } from "@/lib/cart-context";
import { getCurrentCustomerSafe } from "@/lib/customer-auth";
import { getSupportWaHref } from "@/lib/support-contact";
import CartLink from "./CartLink";
import CustomerLogoutButton from "./CustomerLogoutButton";
import CustomerBottomTabBar from "./CustomerBottomTabBar";
import SplashScreen from "./SplashScreen";
import ThemeToggle from "@/components/theme/ThemeToggle";

export const metadata = {
  title: {
    default: "The Farmhill Store Semarang",
    template: "%s | The Farmhill Store",
  },
  description: "Belanja melon premium The Farmhill dan pilihan buah segar dari The Farmhill Store Semarang.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Farmhill Store",
  },
};

export default async function StorefrontLayout({ children }: { children: React.ReactNode }) {
  const { customer, sessionCheckFailed } = await getCurrentCustomerSafe();
  const waHref = getSupportWaHref();

  return (
    <CartProvider isLoggedIn={!!customer}>
      <SplashScreen />
      <div className="fh-storefront min-h-screen bg-[var(--surface-app)] text-[var(--text-body)]">
        <div className="hidden bg-[#24472a] text-white sm:block">
          <div className="mx-auto flex h-8 max-w-[1320px] items-center justify-between px-4 text-[10px] font-medium tracking-[0.02em] sm:h-9 sm:px-6 sm:text-[11px]">
            <p className="hidden items-center gap-2 text-white/90 sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#a9d27a]" />
              Melon premium The Farmhill &amp; pilihan buah segar
            </p>
            <div className="ml-auto flex items-center gap-3 text-white/75 sm:ml-0 sm:gap-4">
              <p className="hidden items-center gap-1.5 md:flex">
                <MapPin size={12} />
                Pengemasan dan pengiriman dari Semarang
              </p>
            </div>
          </div>
        </div>

        <header className="fh-store-header sticky top-0 z-30 border-b border-[var(--border-default)]/80 bg-[var(--surface-card)]/95 shadow-[0_2px_14px_rgba(32,59,41,0.045)] backdrop-blur-xl">
          <div className="mx-auto flex min-h-[72px] max-w-[1320px] items-center gap-3 px-4 sm:px-6 lg:min-h-[86px] lg:gap-7">
            <Link href="/store" aria-label="The Farmhill Store — Beranda" className="flex flex-none items-center">
              <Image
                src="/logo-farmhill-store.png"
                alt="The Farmhill Store"
                width={2368}
                height={1004}
                priority
                className="h-auto w-[112px] sm:w-[154px] lg:w-[174px]"
              />
            </Link>

            <nav className="hidden items-center gap-5 lg:flex" aria-label="Navigasi utama">
              <Link href="/store" className="text-[13px] font-semibold text-[var(--text-body)] hover:text-[var(--text-brand)]">
                Beranda
              </Link>
              <Link href="/store/katalog" className="text-[13px] font-semibold text-[var(--text-body)] hover:text-[var(--text-brand)]">
                Katalog buah
              </Link>
              <Link href="/store/promo" className="text-[13px] font-semibold text-[var(--text-body)] hover:text-[var(--text-brand)]">
                Promo
              </Link>
              <Link href="/store/akun/pesanan" className="text-[13px] font-semibold text-[var(--text-body)] hover:text-[var(--text-brand)]">
                Pesanan
              </Link>
              <Link href="/store/faq" className="text-[13px] font-semibold text-[var(--text-body)] hover:text-[var(--text-brand)]">
                Bantuan
              </Link>
              <Link href="/" className="inline-flex items-center gap-1.5 whitespace-nowrap text-[12px] font-semibold text-[var(--text-brand)] transition-colors hover:text-[var(--text-link-hover)]">
                <ArrowLeft size={14} /> Website utama
              </Link>
            </nav>

            <Link
              href="/store/katalog"
              className="ml-auto hidden h-11 min-w-0 max-w-[290px] flex-1 items-center gap-2.5 rounded-full border border-[var(--border-default)] bg-[var(--surface-app)] px-4 text-[13px] text-[var(--text-subtle)] transition hover:border-[var(--border-brand)] hover:bg-[var(--surface-card)] md:flex lg:ml-auto"
            >
              <Search size={16} />
              <span>Cari melon, buah, atau hampers...</span>
            </Link>

            <Link
              href="/"
              aria-label="Kembali ke Website Utama"
              className="ml-auto inline-flex h-9 flex-none items-center gap-1 rounded-full px-2 text-[10px] font-semibold text-[var(--text-brand)] transition-colors hover:bg-[var(--surface-brand-soft)] lg:hidden"
            >
              <ArrowLeft size={14} />
              <span>Web utama</span>
            </Link>

            <div className="ml-0 flex flex-none items-center gap-1.5 lg:gap-2">
              {sessionCheckFailed ? (
                <a
                  href="/store"
                  className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-[var(--status-danger-fg)] sm:flex"
                  title="Gagal cek status akun — coba muat ulang"
                >
                  <UserRound size={16} />
                  Muat ulang
                </a>
              ) : customer ? (
                <>
                  <Link
                    href="/store/akun"
                    className="hidden items-center gap-2 rounded-full px-3 py-2 text-[13px] font-semibold text-[var(--text-body)] transition hover:bg-[var(--surface-hover)] sm:flex"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--surface-brand-soft)] text-[var(--text-brand)]">
                      <UserRound size={16} />
                    </span>
                    <span>Halo, {customer.nama.split(" ")[0]}</span>
                  </Link>
                  <CustomerLogoutButton />
                </>
              ) : (
                <Link
                  href="/store/login"
                  className="hidden items-center gap-2 rounded-full px-3 py-2 text-[13px] font-semibold text-[var(--text-body)] transition hover:bg-[var(--surface-hover)] sm:flex"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--surface-brand-soft)] text-[var(--text-brand)]">
                    <UserRound size={16} />
                  </span>
                  Masuk
                </Link>
              )}
              <ThemeToggle />
              <CartLink />
            </div>
          </div>
        </header>

        <main className="mx-auto min-h-[55vh] max-w-[1320px] px-4 py-5 pb-28 sm:px-6 sm:py-8 md:pb-12 lg:px-8 lg:py-10">
          {children}
        </main>

        <footer className="fh-store-footer mt-8 bg-[#203b29] text-white" data-reveal>
          <div className="mx-auto grid max-w-[1320px] gap-9 px-5 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] md:py-14 lg:px-8">
            <div className="max-w-md">
              <div className="inline-flex rounded-2xl bg-white px-3 py-2">
                <Image src="/logo-farmhill-store.png" alt="The Farmhill Store" width={2368} height={1004} className="h-auto w-[142px]" />
              </div>
              <p className="mt-4 max-w-sm text-sm leading-7 text-white/75">
                Melon premium hasil budidaya The Farmhill dan beragam pilihan buah untuk menemani keseharian.
              </p>
              <p className="mt-4 flex items-center gap-2 text-xs text-white/60">
                <MapPin size={14} />
                Pengemasan dan pengiriman dari Semarang
              </p>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-white">Jelajahi</h2>
              <div className="mt-4 flex flex-col items-start gap-3 text-sm text-white/70">
                <Link href="/store/katalog" className="hover:text-white">Katalog buah</Link>
                <Link href="/store/promo" className="hover:text-white">Promo</Link>
                <Link href="/store/akun/pesanan" className="hover:text-white">Pesanan saya</Link>
              </div>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-white">Bantuan &amp; informasi</h2>
              <div className="mt-4 flex flex-col items-start gap-3 text-sm text-white/70">
                <Link href="/store/faq" className="hover:text-white">Pertanyaan umum</Link>
                <Link href="/" className="hover:text-white">Profil PT Kebun Bumi Lestari</Link>
                <Link href="/store/syarat-ketentuan" className="hover:text-white">Syarat &amp; ketentuan</Link>
                <Link href="/store/kebijakan-privasi" className="hover:text-white">Kebijakan privasi</Link>
                {waHref ? (
                  <a href={waHref} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-white">
                    Hubungi kami <ArrowUpRight size={14} />
                  </a>
                ) : (
                  <Link href="/store/chat" className="inline-flex items-center gap-1.5 hover:text-white">
                    Hubungi kami <ArrowUpRight size={14} />
                  </Link>
                )}
              </div>
            </div>
          </div>
          <div className="border-t border-white/10">
            <div className="mx-auto flex max-w-[1320px] flex-col gap-1 px-5 py-4 text-[11px] text-white/50 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
              <span>© {new Date().getFullYear()} The Farmhill Store</span>
              <span>Part of PT Kebun Bumi Lestari</span>
            </div>
          </div>
        </footer>

        <CustomerBottomTabBar waHref={waHref} />
      </div>
    </CartProvider>
  );
}

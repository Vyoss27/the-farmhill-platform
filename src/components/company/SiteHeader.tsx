import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Menu } from "lucide-react";
import ThemeToggle from "@/components/theme/ThemeToggle";

const links = [
  { href: "/", label: "Home" },
  { href: "/tentang-kami", label: "Tentang Kami" },
  { href: "/fasilitas-greenhouse", label: "Fasilitas Greenhouse" },
  { href: "/produk", label: "Produk" },
  { href: "/akademi", label: "Akademi" },
  { href: "/artikel-kegiatan", label: "Artikel & Kegiatan" },
  { href: "/solusi-greenhouse", label: "Solusi Greenhouse" },
];

export default function SiteHeader() {
  return (
    <header className="fh-header">
      <div className="fh-header-inner">
        <Link href="/" className="fh-brand" aria-label="The Farmhill — Beranda">
          <Image
            src="/logo-the-farmhill.png"
            alt="The Farmhill"
            width={1600}
            height={500}
            priority
            className="fh-brand-logo"
          />
        </Link>

        <nav className="fh-desktop-nav" aria-label="Navigasi utama">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="fh-nav-link">
              {link.label}
            </Link>
          ))}
        </nav>

        <Link href="/hubungi-kami" className="fh-header-cta">
          Hubungi Kami <ArrowUpRight size={15} />
        </Link>

        <ThemeToggle />

        <details className="fh-mobile-menu">
          <summary aria-label="Buka menu navigasi">
            <Menu size={23} />
          </summary>
          <div className="fh-mobile-panel">
            {links.map((link) => (
              <Link key={link.href} href={link.href}>
                {link.label}
              </Link>
            ))}
            <Link href="/hubungi-kami" className="fh-mobile-cta">
              Hubungi Kami <ArrowUpRight size={15} />
            </Link>
            <Link href="/store" className="fh-mobile-store">
              The Farmhill Store — Semarang
            </Link>
          </div>
        </details>
      </div>
    </header>
  );
}

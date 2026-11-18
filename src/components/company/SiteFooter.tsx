import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Mail, MapPin } from "lucide-react";

const companyLinks = [
  ["Tentang Kami", "/tentang-kami"],
  ["Fasilitas Greenhouse", "/fasilitas-greenhouse"],
  ["Produk", "/produk"],
  ["Akademi", "/akademi"],
];
const exploreLinks = [
  ["Artikel & Kegiatan", "/artikel-kegiatan"],
  ["Solusi Greenhouse", "/solusi-greenhouse"],
  ["Hubungi Kami", "/hubungi-kami"],
];

export default function SiteFooter() {
  return (
    <footer className="fh-footer" data-reveal>
      <div className="fh-container">
        <div className="fh-footer-grid">
          <div className="fh-footer-brand">
            <Link href="/" aria-label="The Farmhill — Beranda">
              <Image
                src="/logo-the-farmhill.png"
                alt="The Farmhill"
                width={1600}
                height={500}
                className="fh-footer-logo"
              />
            </Link>
            <p>
              PT Kebun Bumi Lestari mengembangkan agribisnis melon hidroponik
              dengan perhatian pada proses budidaya, mutu, dan kemitraan.
            </p>
            <div className="fh-footer-meta">
              <span><MapPin size={15} /> Jawa Tengah, Indonesia</span>
              <a href="mailto:halo@thefarmhill.co.id"><Mail size={15} /> halo@thefarmhill.co.id</a>
            </div>
          </div>

          <div>
            <h2>Perusahaan</h2>
            <ul>{companyLinks.map(([label, href]) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul>
          </div>

          <div>
            <h2>Informasi</h2>
            <ul>{exploreLinks.map(([label, href]) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul>
          </div>

          <div className="fh-footer-store">
            <span className="fh-footer-kicker">BELANJA PRODUK SEGAR</span>
            <h2>The Farmhill Store</h2>
            <p>Temukan melon premium dan pilihan buah segar melalui toko kami di Semarang.</p>
            <Link href="/store" className="fh-footer-store-link">
              Masuk ke Store <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
        <div className="fh-footer-bottom">
          <span>© {new Date().getFullYear()} PT Kebun Bumi Lestari. Seluruh hak cipta dilindungi.</span>
          <span>The Farmhill · Grown with care.</span>
        </div>
      </div>
    </footer>
  );
}

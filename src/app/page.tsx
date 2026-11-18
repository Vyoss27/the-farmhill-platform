import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Droplets,
  Truck,
} from "lucide-react";
import SiteHeader from "@/components/company/SiteHeader";
import SiteFooter from "@/components/company/SiteFooter";
import SectionHeading from "@/components/company/SectionHeading";
import CompanyCTA from "@/components/company/CompanyCTA";
import CompanyProfileVideo from "@/components/company/CompanyProfileVideo";
import { companyImages, facilities, products } from "@/lib/company-content";

const trustPoints = [
  { title: "Budidaya hidroponik", sub: "Pengelolaan air dan nutrisi terukur", icon: Droplets },
  { title: "Perhatian pada mutu", sub: "Pemantauan dari tanam hingga panen", icon: CheckCircle2 },
  { title: "Fasilitas greenhouse", sub: "Lingkungan budidaya yang terkelola", icon: Building2 },
  { title: "Kemitraan distribusi", sub: "Melayani kebutuhan buyer dan mitra", icon: Truck },
];

const gallery = [
  { image: companyImages.greenhouse, alt: "Suasana greenhouse dengan tanaman hijau" },
  { image: companyImages.farmer, alt: "Aktivitas pekerja di dalam greenhouse" },
  { image: companyImages.melon, alt: "Buah melon hasil budidaya" },
  { image: companyImages.plants, alt: "Detail tanaman dalam lingkungan budidaya" },
  { image: companyImages.produce, alt: "Pilihan buah segar" },
];

export default function HomePage() {
  return (
    <div className="fh-site">
      <SiteHeader />

      <main>
        <section className="fh-home-hero">
          <Image src={companyImages.hero} alt="Ilustrasi greenhouse pertanian modern" fill priority sizes="100vw" className="fh-cover-image" />
          <div className="fh-container fh-hero-content">
            <p className="fh-eyebrow">PT KEBUN BUMI LESTARI</p>
            <h1>Melon hidroponik premium, ditanam dengan presisi.</h1>
            <p>
              The Farmhill mengembangkan agribisnis melon hidroponik dengan
              perhatian pada proses budidaya, pengendalian mutu, dan hubungan
              jangka panjang dengan mitra.
            </p>
            <div className="fh-hero-actions">
              <Link href="/produk" className="fh-button fh-button-orange">
                Lihat Produk Kami <ArrowRight size={17} />
              </Link>
              <Link href="/hubungi-kami" className="fh-button fh-button-outline">
                Jadwalkan Kunjungan Greenhouse <ArrowUpRight size={17} />
              </Link>
            </div>
            <p className="mt-5 max-w-none text-xs text-white/60">Foto hero merupakan gambar ilustrasi sementara.</p>
          </div>
        </section>

        <div className="fh-trust-wrap">
          <div className="fh-container">
            <div className="fh-trust-strip">
              {trustPoints.map(({ title, sub, icon: Icon }) => (
                <div className="fh-trust-item" key={title}>
                  <div className="fh-trust-icon"><Icon size={21} strokeWidth={1.8} /></div>
                  <div><strong>{title}</strong><span>{sub}</span></div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <section className="fh-section">
          <div className="fh-container fh-about-grid">
            <div className="fh-about-image-wrap">
              <div className="fh-about-image" style={{ position: "absolute", inset: "0 0 0 0" }}>
                <Image src={companyImages.farmer} alt="Ilustrasi aktivitas budidaya di greenhouse" fill sizes="(max-width: 720px) 100vw, 48vw" />
              </div>
              <div className="fh-image-note">
                <strong>Dari semai hingga panen</strong>
                <span>Setiap tahapan budidaya menjadi bagian dari perhatian terhadap mutu.</span>
              </div>
            </div>
            <div className="fh-copy-block">
              <p className="fh-eyebrow">MENGENAL THE FARMHILL</p>
              <h2>Perusahaan agribisnis melon yang menaruh mutu di atas segalanya.</h2>
              <p>
                PT Kebun Bumi Lestari melalui The Farmhill berfokus pada
                pengembangan budidaya melon hidroponik. Proses budidaya,
                pemantauan tanaman, dan penanganan hasil panen menjadi bagian
                penting untuk menjaga kualitas produk.
              </p>
              <p>
                Kami percaya pertanian modern tumbuh melalui proses yang
                terukur, pengetahuan yang terus dikembangkan, serta kolaborasi
                yang baik dengan mitra.
              </p>
              <div className="fh-inline-stats">
                <div className="fh-inline-stat"><strong>Terukur</strong><span>Proses budidaya</span></div>
                <div className="fh-inline-stat"><strong>Terjaga</strong><span>Perhatian pada mutu</span></div>
                <div className="fh-inline-stat"><strong>Terbuka</strong><span>Kolaborasi mitra</span></div>
              </div>
              <Link href="/tentang-kami" className="fh-text-link" style={{ marginTop: 24 }}>
                Kenali perusahaan kami <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>

        <CompanyProfileVideo poster={companyImages.hero} />

        <section className="fh-section fh-section-sunken">
          <div className="fh-container">
            <SectionHeading
              eyebrow="FASILITAS GREENHOUSE"
              title="Tiga lokasi, satu perhatian pada proses dan mutu."
              description="Setiap fasilitas memiliki peran dalam mendukung kegiatan budidaya, pengamatan tanaman, dan pengembangan varietas."
            />
            <div className="fh-card-grid">
              {facilities.map((facility) => (
                <article className="fh-card fh-facility-card" key={facility.name}>
                  <div className="fh-card-image">
                    <Image src={facility.image} alt={`Foto ilustrasi ${facility.name}`} fill sizes="(max-width: 720px) 100vw, 33vw" />
                  </div>
                  <div className="fh-card-body">
                    <span className="fh-card-kicker">{facility.tag}</span>
                    <h3>{facility.name}</h3>
                    <p>{facility.description}</p>
                    <div className="fh-card-bottom"><span>{facility.focus}</span><ArrowUpRight size={16} /></div>
                  </div>
                </article>
              ))}
            </div>
            <div style={{ marginTop: 30, textAlign: "center" }}>
              <Link href="/fasilitas-greenhouse" className="fh-text-link">Jelajahi fasilitas <ArrowRight size={16} /></Link>
            </div>
          </div>
        </section>

        <section className="fh-section" style={{ paddingBottom: 72 }}>
          <div className="fh-container">
            <SectionHeading eyebrow="GALERI THE FARMHILL" title="Sekilas dari kebun dan proses kami." description="Dokumentasi visual kegiatan budidaya dan produk. Foto pada tahap prototipe ini masih menggunakan gambar ilustrasi dari internet." />
          </div>
          <div className="fh-gallery" data-reveal>
            <div className="fh-marquee-track">
              {[...gallery, ...gallery].map((item, index) => (
                <div className="fh-gallery-item" key={`${item.alt}-${index}`}>
                  <Image src={item.image} alt={item.alt} fill sizes="300px" />
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="fh-section fh-section-sunken">
          <div className="fh-container">
            <SectionHeading
              eyebrow="PRODUK UNGGULAN"
              title="Varietas melon pilihan dari The Farmhill."
              description="Kenali karakter setiap varietas dan diskusikan kebutuhan produk untuk ritel, distributor, maupun HORECA."
            />
            <div className="fh-card-grid fh-card-grid-4">
              {products.map((product) => (
                <article className="fh-card" key={product.name}>
                  <div className="fh-card-image">
                    <Image src={product.image} alt={`Foto ilustrasi ${product.name}`} fill sizes="(max-width: 720px) 100vw, 25vw" />
                  </div>
                  <div className="fh-card-body">
                    <span className="fh-card-kicker">VARIETAS MELON</span>
                    <h3>{product.name}</h3>
                    <p>{product.description}</p>
                    <div className="fh-card-tags">
                      {product.segments.map((segment) => <span className="fh-chip" key={segment}>{segment}</span>)}
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <div style={{ marginTop: 30, textAlign: "center" }}>
              <Link href="/produk" className="fh-text-link">Lihat informasi produk <ArrowRight size={16} /></Link>
            </div>
          </div>
        </section>

        <section className="fh-store-section">
          <div className="fh-store-card">
            <div>
              <div className="fh-store-logo">
                <Image src="/logo-farmhill-store.png" alt="The Farmhill Store" width={2368} height={1004} />
              </div>
              <p className="fh-eyebrow" style={{ marginTop: 24 }}>PILIHAN BUAH LEBIH LENGKAP · SEMARANG</p>
              <h2>Lebih banyak pilihan buah, dalam satu tempat.</h2>
              <p>
                Temukan melon premium The Farmhill dan beragam buah segar
                pilihan lainnya melalui The Farmhill Store. Masuk ke toko
                online untuk melihat katalog dan layanan pemesanan.
              </p>
              <div className="fh-hero-actions" style={{ marginTop: 24 }}>
                <Link href="/store" className="fh-button fh-button-forest">
                  Masuk The Farmhill Store <ArrowUpRight size={17} />
                </Link>
              </div>
              <p style={{ marginTop: 12, fontSize: 11 }}>Toko dan pemenuhan pesanan dari Semarang.</p>
            </div>
            <div className="fh-store-gallery">
              <div><Image src={companyImages.produce} alt="Foto ilustrasi buah segar" fill sizes="(max-width: 720px) 100vw, 28vw" /></div>
              <div><Image src={companyImages.melon} alt="Foto ilustrasi melon" fill sizes="(max-width: 720px) 50vw, 20vw" /></div>
              <div><Image src={companyImages.melonCut} alt="Foto ilustrasi potongan melon" fill sizes="(max-width: 720px) 50vw, 20vw" /></div>
            </div>
          </div>
        </section>

        <CompanyCTA
          title="Butuh solusi greenhouse untuk bisnis Anda?"
          description="Diskusikan kebutuhan pengembangan greenhouse, budidaya hidroponik, atau peluang kemitraan bersama tim The Farmhill."
          button="Konsultasi dengan Tim Kami"
        />
      </main>

      <SiteFooter />
    </div>
  );
}

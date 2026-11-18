import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import CompanyShell from "@/components/company/CompanyShell";
import PageHero from "@/components/company/PageHero";
import ArticleListing from "@/components/company/ArticleListing";
import SectionHeading from "@/components/company/SectionHeading";
import CompanyCTA from "@/components/company/CompanyCTA";
import { articles, companyImages } from "@/lib/company-content";

export const metadata = {
  title: "Artikel & Kegiatan",
  description: "Artikel, wawasan, dan informasi kegiatan seputar budidaya melon dan greenhouse The Farmhill.",
};

export default function ArtikelKegiatanPage() {
  const featured = articles[0];
  return (
    <CompanyShell>
      <PageHero
        eyebrow="ARTIKEL & KEGIATAN"
        title="Cerita, pengetahuan, dan kabar dari dunia budidaya."
        description="Ruang untuk berbagi informasi seputar greenhouse, proses budidaya, panen, pascapanen, dan kemitraan."
        image={companyImages.greenhouse}
      />

      <section className="fh-section">
        <div className="fh-container">
          <SectionHeading eyebrow="SOROTAN" title="Pengetahuan yang tumbuh dari proses." align="left" />
          <article className="fh-featured-article">
            <div className="fh-featured-image">
              <Image src={featured.image} alt={`Foto ilustrasi ${featured.title}`} fill sizes="(max-width: 720px) 100vw, 50vw" />
            </div>
            <div className="fh-featured-copy">
              <div className="fh-article-meta"><span>{featured.category}</span><span>·</span><span>{featured.date}</span></div>
              <h2>{featured.title}</h2>
              <p>{featured.excerpt}</p>
              <Link href={`/artikel/${featured.slug}`} className="fh-text-link">
                Baca artikel <ArrowUpRight size={16} />
              </Link>
            </div>
          </article>
        </div>
      </section>

      <section className="fh-section fh-section-sunken">
        <div className="fh-container">
          <SectionHeading eyebrow="JELAJAHI ARTIKEL" title="Pembaruan dan wawasan The Farmhill." description="Pilih topik yang ingin Anda baca. Daftar artikel ini masih berisi konten contoh yang dapat diganti dengan publikasi resmi." />
          <ArticleListing />
        </div>
      </section>

      <CompanyCTA title="Punya pertanyaan atau ingin berkunjung?" description="Hubungi tim kami untuk informasi lebih lanjut mengenai greenhouse, produk, dan peluang kolaborasi." button="Hubungi Kami" />
    </CompanyShell>
  );
}

import Image from "next/image";
import type { CSSProperties } from "react";
import { PackageCheck, Scale } from "lucide-react";
import CompanyShell from "@/components/company/CompanyShell";
import PageHero from "@/components/company/PageHero";
import SectionHeading from "@/components/company/SectionHeading";
import CompanyCTA from "@/components/company/CompanyCTA";
import { companyImages, products } from "@/lib/company-content";

export const metadata = {
  title: "Produk",
  description: "Kenali varietas melon The Farmhill dan standar penanganan hasil panen.",
};

const grades = [
  { label: "A", title: "Pilihan utama", color: "#47713a", description: "Buah dengan tampilan dan karakteristik yang memenuhi kriteria mutu utama perusahaan." },
  { label: "B", title: "Pilihan reguler", color: "#c98a12", description: "Buah dengan variasi tampilan tertentu yang tetap sesuai untuk kebutuhan pasar yang relevan." },
  { label: "C", title: "Pilihan ekonomis", color: "#8a755c", description: "Buah yang dikelompokkan berdasarkan kriteria ukuran atau tampilan sesuai standar grading." },
];

export default function ProdukPage() {
  return (
    <CompanyShell>
      <PageHero
        eyebrow="PRODUK THE FARMHILL"
        title="Varietas melon pilihan, dengan perhatian pada setiap detail."
        description="Kenali karakter varietas melon yang menjadi bagian dari pengembangan produk The Farmhill. Spesifikasi final dapat disesuaikan dengan hasil panen dan standar mutu yang berlaku."
        image={companyImages.melon}
      />

      <section className="fh-section">
        <div className="fh-container">
          <SectionHeading
            eyebrow="VARIETAS MELON"
            title="Empat varietas, karakter yang berbeda."
            description="Informasi varietas pada tahap ini merupakan materi awal website dan perlu diselaraskan dengan katalog produk resmi."
          />
          <div className="fh-card-grid fh-card-grid-4">
            {products.map((product) => (
              <article className="fh-card" key={product.name}>
                <div className="fh-card-image">
                  <Image src={product.image} alt={`Foto ilustrasi ${product.name}`} fill sizes="(max-width: 720px) 100vw, 25vw" />
                </div>
                <div className="fh-card-body">
                  <span className="fh-card-kicker">VARIETAS THE FARMHILL</span>
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>
                  <div className="fh-card-tags">{product.segments.map((segment) => <span className="fh-chip" key={segment}>{segment}</span>)}</div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="fh-section fh-section-sunken">
        <div className="fh-container">
          <SectionHeading
            eyebrow="STANDAR GRADING"
            title="Pengelompokan mutu sebelum produk didistribusikan."
            description="Grading membantu menyelaraskan karakter produk dengan kebutuhan buyer dan saluran distribusi. Kriteria dan istilah grade di bawah ini merupakan gambaran awal yang harus mengikuti standar resmi perusahaan."
          />
          <div className="fh-grade-grid">
            {grades.map((grade) => (
              <article className="fh-grade-card" key={grade.label} style={{ "--grade-color": grade.color } as CSSProperties}>
                <strong>Grade {grade.label}</strong>
                <h3 style={{ margin: "8px 0 0", color: "var(--fh-forest)", fontSize: 15 }}>{grade.title}</h3>
                <p>{grade.description}</p>
              </article>
            ))}
          </div>
          <div className="fh-two-col" style={{ marginTop: 24 }}>
            <div className="fh-panel">
              <div className="fh-value-icon"><Scale size={24} /></div>
              <h2>Spesifikasi produk</h2>
              <p>Informasi bobot, ukuran, tingkat kemanisan, dan ketersediaan mengikuti hasil panen serta pemeriksaan produk.</p>
            </div>
            <div className="fh-panel">
              <div className="fh-value-icon"><PackageCheck size={24} /></div>
              <h2>Kebutuhan buyer</h2>
              <p>Tim dapat membantu membahas kebutuhan volume, pengemasan, dan jadwal pengiriman sesuai kesepakatan.</p>
            </div>
          </div>
        </div>
      </section>

      <CompanyCTA
        title="Ingin memesan atau menjadi mitra buyer?"
        description="Sampaikan kebutuhan produk dan tim The Farmhill akan membantu mengarahkan pembahasan lebih lanjut."
        button="Diskusikan Kebutuhan Produk"
      />
    </CompanyShell>
  );
}

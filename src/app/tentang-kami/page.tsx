import Image from "next/image";
import { CheckCircle2, Eye, Handshake, Leaf, Sprout, Users } from "lucide-react";
import CompanyShell from "@/components/company/CompanyShell";
import PageHero from "@/components/company/PageHero";
import SectionHeading from "@/components/company/SectionHeading";
import CompanyCTA from "@/components/company/CompanyCTA";
import { companyImages, companyValues } from "@/lib/company-content";

const valuesIcons = [CheckCircle2, Eye, Leaf, Users];
const process = [
  ["01", "Pembibitan", "Menyiapkan tanaman dan memastikan kondisi awal pertumbuhan."],
  ["02", "Budidaya", "Mengelola kebutuhan air, nutrisi, dan pemeliharaan tanaman."],
  ["03", "Pemantauan", "Mengamati perkembangan tanaman dan kualitas buah."],
  ["04", "Panen & grading", "Menangani hasil panen sesuai kriteria mutu dan kebutuhan distribusi."],
];

export const metadata = {
  title: "Tentang Kami",
  description: "Kenali PT Kebun Bumi Lestari dan The Farmhill, perusahaan agribisnis melon hidroponik.",
};

export default function TentangKamiPage() {
  return (
    <CompanyShell>
      <PageHero
        eyebrow="TENTANG THE FARMHILL"
        title="Membangun agribisnis melon yang tumbuh dengan proses dan kepercayaan."
        description="PT Kebun Bumi Lestari mengembangkan budidaya melon hidroponik dengan perhatian pada konsistensi proses, mutu produk, dan kolaborasi."
        image={companyImages.farmer}
      />

      <section className="fh-container">
        <div className="fh-stat-row">
          {[
            ["Hidroponik", "Pendekatan budidaya"],
            ["Multi-lokasi", "Pengelolaan greenhouse"],
            ["Dari hulu ke hilir", "Perhatian pada proses"],
            ["Kolaboratif", "Bersama mitra"],
          ].map(([value, label]) => (
            <div className="fh-stat-card" key={value}><strong>{value}</strong><span>{label}</span></div>
          ))}
        </div>
      </section>

      <section className="fh-section">
        <div className="fh-container fh-about-grid">
          <div className="fh-image-panel">
            <Image src={companyImages.greenhouse} alt="Ilustrasi lingkungan greenhouse" fill sizes="(max-width: 720px) 100vw, 48vw" />
          </div>
          <div className="fh-copy-block">
            <p className="fh-eyebrow">CERITA KAMI</p>
            <h2>Berangkat dari keyakinan bahwa pertanian modern harus menjaga mutu.</h2>
            <p>
              The Farmhill merupakan identitas usaha PT Kebun Bumi Lestari
              dalam mengembangkan agribisnis melon hidroponik. Kami menaruh
              perhatian pada proses yang berlangsung di greenhouse, mulai
              dari persiapan tanaman, pemeliharaan, hingga penanganan hasil
              panen.
            </p>
            <p>
              Bagi kami, kualitas tidak hanya dilihat dari hasil akhir.
              Pencatatan, pengamatan, evaluasi, dan kerja sama menjadi bagian
              penting dalam membangun proses produksi yang semakin baik.
            </p>
            <p>
              Kami terus membuka ruang dialog dengan buyer, mitra distribusi,
              komunitas, dan pihak yang ingin mengenal budidaya hidroponik
              lebih dekat.
            </p>
          </div>
        </div>
      </section>

      <section className="fh-section fh-section-sunken">
        <div className="fh-container">
          <SectionHeading eyebrow="ARAH KAMI" title="Menumbuhkan bisnis melalui mutu, pengetahuan, dan kolaborasi." />
          <div className="fh-two-col">
            <article className="fh-panel">
              <div className="fh-value-icon"><Sprout size={25} /></div>
              <h2>Visi</h2>
              <p>Menjadi bagian dari pengembangan agribisnis melon hidroponik yang konsisten, bertanggung jawab, dan dipercaya oleh pasar.</p>
            </article>
            <article className="fh-panel">
              <div className="fh-value-icon"><Handshake size={25} /></div>
              <h2>Misi</h2>
              <ul>
                <li>Mengembangkan proses budidaya yang terukur dan berorientasi pada mutu.</li>
                <li>Meningkatkan pengetahuan dan keterampilan dalam pengelolaan greenhouse.</li>
                <li>Membangun kemitraan yang saling mendukung di sepanjang rantai pasok.</li>
              </ul>
            </article>
          </div>
        </div>
      </section>

      <section className="fh-section">
        <div className="fh-container">
          <SectionHeading eyebrow="NILAI THE FARMHILL" title="Prinsip yang kami upayakan dalam setiap proses." description="Nilai ini menjadi arah kerja yang terus dikembangkan bersama tim dan mitra." />
          <div className="fh-value-grid">
            {companyValues.map((value, index) => {
              const Icon = valuesIcons[index] ?? CheckCircle2;
              return (
                <article className="fh-value-card" key={value.title}>
                  <div className="fh-value-icon"><Icon size={24} strokeWidth={1.8} /></div>
                  <h3>{value.title}</h3>
                  <p>{value.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="fh-section fh-section-dark" style={{ background: "var(--fh-forest)" }}>
        <div className="fh-container">
          <SectionHeading eyebrow="PROSES KAMI" title="Perhatian pada setiap tahap, dari semai hingga distribusi." description="Gambaran umum alur budidaya dan penanganan hasil yang dapat disesuaikan dengan standar operasional perusahaan." />
          <div className="fh-process-grid">
            {process.map(([number, title, description]) => (
              <div className="fh-process-step" key={number}>
                <span>{number}</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CompanyCTA
        title="Ingin mengenal The Farmhill lebih dekat?"
        description="Hubungi tim kami untuk berdiskusi mengenai perusahaan, produk, kunjungan greenhouse, atau peluang kerja sama."
        button="Hubungi Kami"
      />
    </CompanyShell>
  );
}

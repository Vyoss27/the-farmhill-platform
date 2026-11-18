import Image from "next/image";
import { BookOpen, Droplets, GraduationCap, Sprout } from "lucide-react";
import CompanyShell from "@/components/company/CompanyShell";
import PageHero from "@/components/company/PageHero";
import SectionHeading from "@/components/company/SectionHeading";
import CompanyCTA from "@/components/company/CompanyCTA";
import { companyImages } from "@/lib/company-content";

export const metadata = {
  title: "Akademi",
  description: "Ruang pembelajaran dan berbagi pengetahuan mengenai budidaya hidroponik dan greenhouse.",
};

const topics = [
  { icon: Sprout, title: "Dasar budidaya melon", description: "Pengenalan tahapan budidaya, pembibitan, pemeliharaan, dan pengamatan pertumbuhan tanaman." },
  { icon: Droplets, title: "Nutrisi dan irigasi", description: "Memahami peran air, nutrisi, dan pengelolaan irigasi dalam sistem budidaya hidroponik." },
  { icon: BookOpen, title: "Panen dan pascapanen", description: "Mengenal penanganan hasil panen, sortasi, grading, dan persiapan produk untuk distribusi." },
];

export default function AkademiPage() {
  return (
    <CompanyShell>
      <PageHero
        eyebrow="AKADEMI THE FARMHILL"
        title="Pengetahuan budidaya tumbuh saat dibagikan."
        description="Halaman Akademi disiapkan sebagai ruang informasi pembelajaran dan berbagi pengetahuan seputar greenhouse, hidroponik, dan penanganan hasil panen."
        image={companyImages.plants}
      />

      <section className="fh-section">
        <div className="fh-container fh-about-grid">
          <div className="fh-image-panel">
            <Image src={companyImages.farmer} alt="Foto ilustrasi pembelajaran dan pengamatan tanaman" fill sizes="(max-width: 720px) 100vw, 48vw" />
          </div>
          <div className="fh-copy-block">
            <p className="fh-eyebrow">BELAJAR DARI PROSES</p>
            <h2>Menghubungkan pengetahuan dengan pengalaman lapangan.</h2>
            <p>
              Budidaya hidroponik memerlukan pemahaman tentang tanaman,
              lingkungan tumbuh, air, nutrisi, serta penanganan hasil panen.
              Pembelajaran yang menggabungkan teori dan pengamatan lapangan
              dapat membantu peserta memahami hubungan antarproses tersebut.
            </p>
            <p>
              Informasi program, jadwal, peserta, dan mekanisme pendaftaran
              Akademi The Farmhill akan ditampilkan setelah ditetapkan oleh
              perusahaan.
            </p>
          </div>
        </div>
      </section>

      <section className="fh-section fh-section-sunken">
        <div className="fh-container">
          <SectionHeading eyebrow="TOPIK PEMBELAJARAN" title="Ruang belajar yang dekat dengan praktik." description="Berikut topik awal yang dapat dikembangkan menjadi materi, kelas, atau program kunjungan." />
          <div className="fh-card-grid fh-card-grid-3">
            {topics.map(({ icon: Icon, title, description }) => (
              <article className="fh-value-card" key={title}>
                <div className="fh-value-icon"><Icon size={25} /></div>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="fh-section">
        <div className="fh-container">
          <div className="fh-panel" style={{ display: "flex", alignItems: "center", gap: 24 }}>
            <div className="fh-value-icon"><GraduationCap size={27} /></div>
            <div>
              <h2 style={{ marginBottom: 6 }}>Program pembelajaran sedang disiapkan.</h2>
              <p style={{ margin: 0 }}>Hubungi tim kami untuk menyampaikan minat terhadap kegiatan edukasi, kunjungan, atau kolaborasi pembelajaran.</p>
            </div>
          </div>
        </div>
      </section>

      <CompanyCTA title="Tertarik belajar dan berkolaborasi?" description="Sampaikan minat Anda kepada tim The Farmhill untuk mendapatkan informasi lebih lanjut." button="Hubungi Kami" />
    </CompanyShell>
  );
}

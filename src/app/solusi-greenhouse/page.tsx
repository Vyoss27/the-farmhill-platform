import Image from "next/image";
import { Building2, ClipboardCheck, Leaf } from "lucide-react";
import CompanyShell from "@/components/company/CompanyShell";
import PageHero from "@/components/company/PageHero";
import SectionHeading from "@/components/company/SectionHeading";
import CompanyCTA from "@/components/company/CompanyCTA";
import { companyImages } from "@/lib/company-content";

export const metadata = {
  title: "Solusi Greenhouse",
  description: "Informasi awal mengenai peluang diskusi dan kolaborasi pengembangan greenhouse bersama The Farmhill.",
};

const topics = [
  { icon: Building2, title: "Perencanaan fasilitas", description: "Diskusi awal mengenai tujuan budidaya, kebutuhan lokasi, dan gambaran fasilitas greenhouse." },
  { icon: Leaf, title: "Pendekatan budidaya", description: "Membahas sistem tanam, kebutuhan tanaman, serta pengelolaan air dan nutrisi." },
  { icon: ClipboardCheck, title: "Operasional dan evaluasi", description: "Menyusun topik diskusi mengenai prosedur kerja, pencatatan, dan evaluasi proses budidaya." },
];

export default function SolusiGreenhousePage() {
  return (
    <CompanyShell>
      <PageHero
        eyebrow="SOLUSI GREENHOUSE"
        title="Membangun proses budidaya yang sesuai dengan kebutuhan."
        description="Punya rencana mengembangkan greenhouse atau meningkatkan proses budidaya? Mulai dengan mendiskusikan kebutuhan dan tujuan usaha Anda."
        image={companyImages.greenhouse}
      />

      <section className="fh-section">
        <div className="fh-container fh-about-grid">
          <div className="fh-copy-block">
            <p className="fh-eyebrow">DISKUSI KEBUTUHAN</p>
            <h2>Setiap rencana budidaya dimulai dari kebutuhan yang jelas.</h2>
            <p>
              Pengembangan greenhouse perlu mempertimbangkan tujuan produksi,
              karakter lokasi, jenis tanaman, sumber daya, dan kesiapan
              operasional. Karena itu, pembahasan awal sebaiknya dimulai dari
              kebutuhan dan kondisi yang dihadapi.
            </p>
            <p>
              Halaman ini menjadi pintu informasi untuk menjajaki peluang
              diskusi dan kolaborasi. Lingkup layanan, bentuk pendampingan,
              serta ketersediaan proyek perlu dikonfirmasi langsung kepada
              perusahaan.
            </p>
          </div>
          <div className="fh-image-panel">
            <Image src={companyImages.farmer} alt="Foto ilustrasi kegiatan pertanian di greenhouse" fill sizes="(max-width: 720px) 100vw, 48vw" />
          </div>
        </div>
      </section>

      <section className="fh-section fh-section-sunken">
        <div className="fh-container">
          <SectionHeading eyebrow="AREA DISKUSI" title="Hal-hal yang dapat dibicarakan bersama tim." />
          <div className="fh-card-grid fh-card-grid-3">
            {topics.map(({ icon: Icon, title, description }) => (
              <article className="fh-value-card" key={title}>
                <div className="fh-value-icon"><Icon size={24} /></div>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <CompanyCTA
        title="Ceritakan rencana greenhouse Anda."
        description="Tim The Farmhill dapat membantu mengarahkan diskusi awal sesuai kebutuhan dan informasi yang tersedia."
        button="Mulai Diskusi"
      />
    </CompanyShell>
  );
}

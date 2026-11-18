import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Droplets, Leaf, ThermometerSun } from "lucide-react";
import CompanyShell from "@/components/company/CompanyShell";
import PageHero from "@/components/company/PageHero";
import SectionHeading from "@/components/company/SectionHeading";
import CompanyCTA from "@/components/company/CompanyCTA";
import { companyImages, facilities } from "@/lib/company-content";

export const metadata = {
  title: "Fasilitas Greenhouse",
  description: "Informasi fasilitas greenhouse The Farmhill dan pendekatan budidaya melon hidroponik.",
};

const capabilities = [
  { icon: Droplets, title: "Pengelolaan nutrisi", description: "Memperhatikan kebutuhan air dan nutrisi tanaman sepanjang siklus budidaya." },
  { icon: ThermometerSun, title: "Pengamatan lingkungan", description: "Memantau kondisi lingkungan tanam sebagai bagian dari perawatan tanaman." },
  { icon: Leaf, title: "Pemeliharaan tanaman", description: "Melakukan pengamatan rutin terhadap pertumbuhan dan kondisi tanaman." },
];

export default function FasilitasPage() {
  return (
    <CompanyShell>
      <PageHero
        eyebrow="FASILITAS GREENHOUSE"
        title="Lingkungan budidaya yang dirancang untuk mendukung pertumbuhan."
        description="Kenali fasilitas dan area kegiatan The Farmhill. Foto pada halaman ini merupakan ilustrasi sementara, bukan dokumentasi lokasi perusahaan."
        image={companyImages.greenhouse}
      />

      <section className="fh-section">
        <div className="fh-container">
          <SectionHeading
            eyebrow="LOKASI KEGIATAN"
            title="Fasilitas yang mendukung proses budidaya."
            description="Nama dan fokus fasilitas berikut mengikuti materi prototype dan perlu dicocokkan kembali dengan informasi operasional resmi."
          />
          <div className="fh-card-grid">
            {facilities.map((facility, index) => (
              <article className="fh-card fh-facility-card" key={facility.name}>
                <div className="fh-card-image">
                  <Image src={facility.image} alt={`Foto ilustrasi ${facility.name}`} fill sizes="(max-width: 720px) 100vw, 33vw" />
                </div>
                <div className="fh-card-body">
                  <span className="fh-card-kicker">FASILITAS 0{index + 1}</span>
                  <h3>{facility.name}</h3>
                  <p>{facility.description}</p>
                  <div className="fh-card-bottom"><span>{facility.focus}</span><ArrowUpRight size={16} /></div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="fh-section fh-section-sunken">
        <div className="fh-container fh-about-grid">
          <div className="fh-copy-block">
            <p className="fh-eyebrow">PENGELOLAAN GREENHOUSE</p>
            <h2>Budidaya yang baik dimulai dari pengamatan yang konsisten.</h2>
            <p>
              Pengelolaan greenhouse melibatkan lebih dari sekadar bangunan
              pelindung. Kebutuhan tanaman, sirkulasi udara, air, nutrisi,
              sanitasi, dan pencatatan perlu diperhatikan sebagai satu
              rangkaian proses.
            </p>
            <p>
              Setiap fasilitas dapat memiliki fokus operasional yang berbeda,
              namun tetap membutuhkan prosedur kerja dan evaluasi yang jelas.
            </p>
            <Link href="/hubungi-kami" className="fh-text-link" style={{ marginTop: 18 }}>
              Jadwalkan diskusi atau kunjungan <ArrowUpRight size={16} />
            </Link>
          </div>
          <div className="fh-image-panel">
            <Image src={companyImages.farmer} alt="Ilustrasi aktivitas pemantauan tanaman di greenhouse" fill sizes="(max-width: 720px) 100vw, 48vw" />
          </div>
        </div>
      </section>

      <section className="fh-section">
        <div className="fh-container">
          <SectionHeading eyebrow="FOKUS OPERASIONAL" title="Tiga hal yang menjadi perhatian dalam pengelolaan." />
          <div className="fh-value-grid fh-value-grid-3">
            {capabilities.map(({ icon: Icon, title, description }) => (
              <article className="fh-value-card" key={title}>
                <div className="fh-value-icon"><Icon size={24} /></div>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <CompanyCTA title="Ingin melihat proses budidaya secara langsung?" description="Hubungi tim The Farmhill untuk menanyakan ketersediaan kunjungan dan informasi fasilitas." button="Hubungi Tim Kami" />
    </CompanyShell>
  );
}

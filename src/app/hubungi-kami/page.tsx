import { Mail, MapPin, MessageCircle } from "lucide-react";
import CompanyShell from "@/components/company/CompanyShell";
import PageHero from "@/components/company/PageHero";
import ContactForm from "@/components/company/ContactForm";
import { companyImages, contactEmail } from "@/lib/company-content";

export const metadata = {
  title: "Hubungi Kami",
  description: "Hubungi PT Kebun Bumi Lestari dan The Farmhill untuk informasi produk, kunjungan, dan peluang kemitraan.",
};

export default function HubungiKamiPage() {
  return (
    <CompanyShell>
      <PageHero
        eyebrow="HUBUNGI THE FARMHILL"
        title="Mari mulai percakapan dan peluang kolaborasi."
        description="Sampaikan pertanyaan mengenai perusahaan, produk, kunjungan greenhouse, atau peluang kerja sama."
        image={companyImages.farmer}
      />

      <section className="fh-section">
        <div className="fh-container fh-contact-grid">
          <aside className="fh-contact-card">
            <p className="fh-eyebrow" style={{ color: "#f2b36e" }}>KONTAK PERUSAHAAN</p>
            <h2>Tim The Farmhill siap mendengar kebutuhan Anda.</h2>
            <p>Gunakan informasi kontak berikut sebagai kanal awal. Pastikan alamat email dan lokasi kantor telah dikonfirmasi sebelum website dipublikasikan.</p>
            <div style={{ display: "grid", gap: 18, marginTop: 28 }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                <Mail size={19} color="#f2b36e" />
                <div><small style={{ color: "rgba(250,246,236,.6)" }}>EMAIL</small><br /><a href={`mailto:${contactEmail}`}>{contactEmail}</a></div>
              </div>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                <MapPin size={19} color="#f2b36e" />
                <div><small style={{ color: "rgba(250,246,236,.6)" }}>WILAYAH</small><br /><span>Jawa Tengah, Indonesia</span></div>
              </div>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                <MessageCircle size={19} color="#f2b36e" />
                <div><small style={{ color: "rgba(250,246,236,.6)" }}>KEPERLUAN</small><br /><span>Produk, kunjungan, edukasi, dan kemitraan</span></div>
              </div>
            </div>
          </aside>
          <ContactForm email={contactEmail} />
        </div>
      </section>
    </CompanyShell>
  );
}

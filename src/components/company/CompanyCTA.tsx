import Link from "next/link";
import { ArrowUpRight, Sprout } from "lucide-react";

export default function CompanyCTA({
  title = "Mari bertumbuh bersama The Farmhill.",
  description = "Diskusikan kebutuhan produk, kunjungan greenhouse, atau peluang kolaborasi bersama tim kami.",
  button = "Hubungi Tim Kami",
  href = "/hubungi-kami",
}: {
  title?: string;
  description?: string;
  button?: string;
  href?: string;
}) {
  return (
    <section className="fh-cta-wrap">
      <div className="fh-container">
        <div className="fh-cta">
          <div className="fh-cta-icon"><Sprout size={30} strokeWidth={1.6} /></div>
          <div className="fh-cta-copy">
            <p className="fh-eyebrow">KOLABORASI & KEMITRAAN</p>
            <h2>{title}</h2>
            <p>{description}</p>
          </div>
          <Link href={href} className="fh-button fh-button-orange">
            {button} <ArrowUpRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
}

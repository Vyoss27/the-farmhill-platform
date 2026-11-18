import Image from "next/image";

export default function PageHero({
  eyebrow,
  title,
  description,
  image,
}: {
  eyebrow: string;
  title: string;
  description: string;
  image: string;
}) {
  return (
    <section className="fh-page-hero">
      <Image src={image} alt="" fill priority sizes="100vw" className="fh-cover-image" />
      <div className="fh-page-hero-overlay" />
      <div className="fh-container fh-page-hero-content">
        <p className="fh-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="fh-page-hero-description">{description}</p>
      </div>
    </section>
  );
}

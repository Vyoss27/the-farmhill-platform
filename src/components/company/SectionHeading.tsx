export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
}: {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "center" | "left";
}) {
  return (
    <div className={`fh-section-heading fh-section-heading-${align}`}>
      <p className="fh-eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      {description ? <p className="fh-section-description">{description}</p> : null}
    </div>
  );
}

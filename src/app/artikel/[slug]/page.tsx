import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import CompanyShell from "@/components/company/CompanyShell";
import CompanyCTA from "@/components/company/CompanyCTA";
import { articles } from "@/lib/company-content";

export function generateStaticParams() {
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = articles.find((item) => item.slug === slug);
  return article ? { title: article.title, description: article.excerpt } : { title: "Artikel tidak ditemukan" };
}

export default async function ArticleDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = articles.find((item) => item.slug === slug);
  if (!article) notFound();

  return (
    <CompanyShell>
      <section className="fh-section">
        <div className="fh-container fh-article-detail">
          <Link href="/artikel-kegiatan" className="fh-text-link" style={{ marginBottom: 24 }}>
            <ArrowLeft size={16} /> Kembali ke Artikel & Kegiatan
          </Link>
          <div className="fh-article-meta"><span>{article.category}</span><span>·</span><span>{article.date}</span><span>·</span><span>{article.readTime}</span></div>
          <h1 style={{ margin: "14px 0 22px", color: "var(--fh-forest)", fontFamily: "var(--fh-font-display)", fontSize: "clamp(34px,5vw,52px)", lineHeight: 1.1, letterSpacing: "-.04em" }}>
            {article.title}
          </h1>
          <p style={{ fontSize: 17, lineHeight: 1.75 }}>{article.excerpt}</p>
          <div className="fh-article-detail-image">
            <Image src={article.image} alt={`Foto ilustrasi ${article.title}`} fill sizes="(max-width: 820px) 100vw, 820px" priority />
          </div>
          {article.body.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          <p style={{ marginTop: 26, color: "var(--fh-sage)", fontSize: 11, fontWeight: 700 }}>
            CATATAN: INI ADALAH KONTEN CONTOH PROTOTIPE.
          </p>
        </div>
      </section>
      <CompanyCTA title="Ingin berdiskusi lebih lanjut?" description="Tim The Farmhill siap menerima pertanyaan mengenai produk, greenhouse, dan peluang kolaborasi." />
    </CompanyShell>
  );
}

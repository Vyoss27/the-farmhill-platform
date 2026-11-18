"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { articles, articleCategories } from "@/lib/company-content";

export default function ArticleListing() {
  const [active, setActive] = useState("Semua");
  const filtered = useMemo(
    () => active === "Semua" ? articles : articles.filter((article) => article.category === active),
    [active],
  );

  return (
    <>
      <div className="fh-filter-row" aria-label="Filter artikel">
        {articleCategories.map((category) => (
          <button
            key={category}
            type="button"
            className={`fh-filter-chip ${active === category ? "fh-filter-chip-active" : ""}`}
            aria-pressed={active === category}
            onClick={() => setActive(category)}
          >
            {category}
          </button>
        ))}
      </div>
      <div className="fh-article-grid">
        {filtered.map((article) => (
          <article className="fh-card fh-article-card" key={article.slug}>
            <div className="fh-card-image">
              <Image src={article.image} alt={`Foto ilustrasi ${article.title}`} fill sizes="(max-width: 720px) 100vw, 33vw" />
            </div>
            <div className="fh-card-body">
              <div className="fh-article-meta"><span>{article.category}</span><span>·</span><span>{article.date}</span></div>
              <h3>{article.title}</h3>
              <p>{article.excerpt}</p>
              <Link href={`/artikel/${article.slug}`} className="fh-text-link" style={{ marginTop: 17 }}>
                Baca selengkapnya <ArrowUpRight size={15} />
              </Link>
            </div>
          </article>
        ))}
      </div>
      <p style={{ marginTop: 20, color: "var(--fh-muted)", fontSize: 11 }}>
        Artikel dan foto pada halaman ini adalah konten contoh untuk prototipe, bukan pemberitaan kegiatan aktual perusahaan.
      </p>
    </>
  );
}

"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { CATEGORY_LABEL } from "@/lib/catalog";
import { useCart } from "@/lib/cart-context";
import type { CatalogProduct } from "@/lib/catalog-query";
import ProductCard from "./ProductCard";

export type { CatalogProduct };

export default function CatalogClient({
  products,
  categories,
  initialCategory,
  initialSearch,
}: {
  products: CatalogProduct[];
  categories: string[];
  initialCategory?: string;
  initialSearch?: string;
}) {
  const [active, setActive] = useState<string>(initialCategory && categories.includes(initialCategory) ? initialCategory : "semua");
  const [search, setSearch] = useState(initialSearch ?? "");
  const { isLoggedIn } = useCart();

  const filtered = useMemo(() => {
    // "Sale" = kartu melon Imperfect; kategori Melon hanya menampilkan kartu Perfect.
    const byCategory =
      active === "semua"
        ? products
        : active === "sale"
          ? products.filter((p) => p.variant === "imperfect")
          : products.filter((p) => p.jenisItem === active && p.variant !== "imperfect");
    const term = search.trim().toLowerCase();
    if (!term) return byCategory;
    return byCategory.filter((p) => p.nama.toLowerCase().includes(term));
  }, [products, active, search]);

  return (
    <div className="mt-7">
      {!isLoggedIn && (
        <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-[var(--status-success-border)] bg-[var(--surface-brand-soft)] px-4 py-3 text-[12px] leading-5 text-[var(--text-brand)]">
          <span aria-hidden className="mt-0.5 text-base">🔒</span>
          <p>Katalog dapat dilihat bebas. Untuk memesan produk, silakan <Link href={`/store/login?next=${encodeURIComponent("/store/katalog")}`} className="font-semibold underline underline-offset-2">login atau buat akun</Link> terlebih dahulu.</p>
        </div>
      )}
      <div className="relative max-w-2xl">
        <Search size={18} strokeWidth={1.9} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-subtle)]" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari melon, buah, jus, hampers..."
          className="h-12 w-full rounded-full border border-[var(--border-default)] bg-[var(--surface-card)] pl-11 pr-4 text-sm text-[var(--text-body)] shadow-[var(--shadow-xs)] outline-none transition placeholder:text-[var(--text-subtle)] focus:border-[var(--border-focus)] focus:shadow-[var(--shadow-focus)]"
        />
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <CategoryChip label="Semua produk" active={active === "semua"} onClick={() => setActive("semua")} />
        {categories.map((cat) => (
          <CategoryChip key={cat} label={cat === "sale" ? "Sale" : (CATEGORY_LABEL[cat] ?? cat)} active={active === cat} onClick={() => setActive(cat)} />
        ))}
      </div>

      <div className="mb-4 mt-7 flex items-center justify-between gap-3">
        <p className="text-[13px] text-[var(--text-muted)]">
          Menampilkan <span className="font-semibold text-[var(--text-heading)]">{filtered.length}</span> produk
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-card)] px-5 py-14 text-center">
          <p className="font-serif text-xl font-semibold text-[var(--text-heading)]">Produk belum ditemukan</p>
          <p className="mt-2 text-sm text-[var(--text-muted)]">Coba gunakan kata kunci atau kategori yang berbeda.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
          {filtered.map((product) => (
            <ProductCard key={product.entryKey} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

function CategoryChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-4 py-2.5 text-[12px] font-semibold transition-all ${
        active
          ? "bg-[var(--surface-brand)] text-white shadow-sm"
          : "border border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--text-body)] hover:border-[var(--border-brand)] hover:bg-[var(--surface-brand-soft)]"
      }`}
    >
      {label}
    </button>
  );
}

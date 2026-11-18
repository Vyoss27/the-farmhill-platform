import { db } from "@/lib/db";
import { toCatalogEntries } from "@/lib/catalog-query";
import CatalogClient from "../CatalogClient";

export default async function KatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string; cari?: string }>;
}) {
  const { kategori, cari } = await searchParams;

  const products = await db.product.findMany({
    where: { status: { in: ["aktif", "habis"] } },
    include: { saleUnits: { include: { stock: true } }, stock: true, photos: { orderBy: { urutan: "asc" }, take: 1 } },
    orderBy: { createdAt: "asc" },
  });

  const catalogProducts = products.flatMap(toCatalogEntries);
  const categories: string[] = Array.from(new Set(products.map((p) => p.jenisItem)));
  // Melon Imperfect tampil sebagai kartu terpisah di kategori "Sale".
  if (catalogProducts.some((p) => p.variant === "imperfect")) categories.push("sale");

  return (
    <div>
      <div className="rounded-[24px] bg-[var(--surface-brand-soft)] px-5 py-6 sm:px-8 sm:py-8">
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--text-brand)]">The Farmhill Store</p>
        <h1 className="font-serif text-[30px] font-semibold tracking-[-0.025em] text-[var(--text-heading)] sm:text-[38px]">Temukan buah favoritmu.</h1>
        <p className="mt-2 max-w-2xl text-[13px] leading-6 text-[var(--text-muted)] sm:text-[15px]">
          Pilih melon premium The Farmhill dan beragam buah pilihan untuk kebutuhan sehari-hari maupun momen spesial.
        </p>
      </div>

      <CatalogClient
        products={catalogProducts}
        categories={categories}
        initialCategory={kategori}
        initialSearch={cari}
      />
    </div>
  );
}

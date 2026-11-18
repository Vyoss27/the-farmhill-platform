import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { db } from "@/lib/db";
import { CATEGORY_LABEL, CATEGORY_ICON } from "@/lib/catalog";
import { stockUnitId, usesUnitStock } from "@/lib/stock-target";
import { MELON_SIZES } from "@/lib/melon-size";
import ProductDetailClient from "./ProductDetailClient";

export default async function ProductDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ grade?: string }>;
}) {
  const { id } = await params;
  const { grade } = await searchParams;

  const product = await db.product.findUnique({
    where: { id },
    include: { saleUnits: { include: { stock: true } }, stock: true, photos: { orderBy: { urutan: "asc" }, take: 1 } },
  });

  // Produk "draft" sengaja disembunyikan dari toko — jangan bisa dibuka (dan ditambah ke keranjang) lewat link langsung.
  if (!product || product.status === "draft") notFound();

  const hasSizes = product.saleUnits.some((u) => u.ukuran);
  // Unit Perfect tanpa ukuran hanyalah KOLAM stok — tidak tampil sebagai pilihan.
  let visibleUnits = hasSizes ? product.saleUnits.filter((u) => !(u.grade === "perfect" && !u.ukuran)) : product.saleUnits;

  // Melon dengan Perfect DAN Imperfect: satu halaman = satu grade (Imperfect dijual terpisah di bagian "Sale").
  const adaPerfect = product.saleUnits.some((u) => u.grade === "perfect");
  const adaImperfect = product.saleUnits.some((u) => u.grade === "imperfect" && !u.ukuran);
  const variant = adaPerfect && adaImperfect ? (grade === "imperfect" ? "imperfect" : "perfect") : null;
  if (variant) visibleUnits = visibleUnits.filter((u) => u.grade === variant);
  // Urut Standar -> besar supaya pilihan awal selalu ukuran standar.
  const sizeIndex = (u: { ukuran: string | null }) => (u.ukuran ? MELON_SIZES.findIndex((s) => s.kode === u.ukuran) : -1);
  visibleUnits = [...visibleUnits].sort((a, b) => sizeIndex(a) - sizeIndex(b));

  // Stok tingkat harga Perfect ada di kolam bersama (unit Perfect tanpa size).
  const unitById = new Map(product.saleUnits.map((u) => [u.id, u]));
  const stokKolam = (u: (typeof product.saleUnits)[number]) => unitById.get(stockUnitId(u))?.stock ?? u.stock;
  const tersediaDi = (u: (typeof product.saleUnits)[number]) =>
    Math.max(0, Number(stokKolam(u)?.jumlah ?? 0) - Number(stokKolam(u)?.ditahan ?? 0));

  // Ketersediaan = jumlah semua KOLAM stok milik unit yang tampil (tiap kolam dihitung sekali).
  const kolamIds = new Set(visibleUnits.filter(usesUnitStock).map((u) => stockUnitId(u)));
  const tersedia =
    kolamIds.size > 0
      ? [...kolamIds].reduce((sum, kid) => {
          const s = unitById.get(kid)?.stock;
          return sum + Math.max(0, Number(s?.jumlah ?? 0) - Number(s?.ditahan ?? 0));
        }, 0)
      : Number(product.stock?.jumlah ?? 0) - Number(product.stock?.ditahan ?? 0);
  const isHabis = product.status === "habis" || tersedia <= 0;
  const saleUnits = visibleUnits.map((u) => ({
    id: u.id,
    satuan: u.satuan,
    grade: u.grade,
    ukuran: u.ukuran,
    harga: Number(u.harga),
    estBerat: u.estBerat ? Number(u.estBerat) : null,
    minOrder: u.minOrder,
    stokTersedia: usesUnitStock(u) ? tersediaDi(u) : null,
  }));
  const Icon = CATEGORY_ICON[product.jenisItem];

  return (
    <div>
      <Link
        href="/store/katalog"
        className="inline-flex items-center gap-2 rounded-full border border-[var(--border-default)] bg-[var(--surface-card)] px-4 py-2 text-[12px] font-semibold text-[var(--text-muted)] transition hover:border-[var(--border-brand)] hover:text-[var(--text-brand)]"
      >
        <ArrowLeft size={14} strokeWidth={2} />
        Kembali ke katalog
      </Link>

      <div className="mt-5 grid gap-5 md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] md:items-start lg:gap-8">
        <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-[26px] bg-[var(--surface-sunken)] shadow-[var(--shadow-sm)]">
          {product.photos[0]?.url ? (
            <Image
              src={product.photos[0].url}
              alt={product.nama}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
              priority
            />
          ) : (
            Icon && <Icon size={72} strokeWidth={1.2} className="text-[var(--text-subtle)]" />
          )}
          <span className="absolute left-4 top-4 rounded-full border border-white/70 bg-[var(--surface-card)]/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--text-brand)] shadow-sm backdrop-blur">
            {CATEGORY_LABEL[product.jenisItem] ?? product.jenisItem}
          </span>
        </div>

        <div className="rounded-[26px] border border-[var(--border-default)] bg-[var(--surface-card)] p-5 shadow-[var(--shadow-sm)] sm:p-7">
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--text-brand)]">
            Pilihan The Farmhill Store
          </span>
          <h1 className="mt-2 font-serif text-[30px] font-semibold leading-tight tracking-[-0.025em] text-[var(--text-heading)] sm:text-[36px]">
            {product.nama}
            {variant === "imperfect" && (
              <span className="ml-2 inline-block -translate-y-1 rounded-full bg-[var(--surface-accent-soft)] px-3 py-1 align-middle font-sans text-[10px] font-bold uppercase tracking-[0.05em] text-[var(--text-accent)]">
                Sale
              </span>
            )}
          </h1>
          {product.asalKebun && <p className="mt-3 text-[13px] font-medium text-[var(--text-muted)]">{product.asalKebun}</p>}
          {product.deskripsi && (
            <p className="mt-4 max-w-[58ch] text-[14px] leading-7 text-[var(--text-muted)]">{product.deskripsi}</p>
          )}

          <div className="mt-6 border-t border-[var(--border-subtle)] pt-6">
            <ProductDetailClient
              productId={product.id}
              nama={product.nama}
              jenisItem={product.jenisItem}
              saleUnits={saleUnits}
              isHabis={isHabis}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

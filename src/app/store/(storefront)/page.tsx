import Link from "next/link";
import { ArrowRight, ChevronRight, Leaf, ShieldCheck, Truck } from "lucide-react";
import { db } from "@/lib/db";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { toCatalogEntries, type CatalogProduct } from "@/lib/catalog-query";
import { CATEGORY_LABEL, CATEGORY_ICON } from "@/lib/catalog";
import { FAQ_ITEMS } from "@/lib/faq-data";
import HeroCarousel, { type HeroSlide } from "./HeroCarousel";
import ProductCard from "./ProductCard";
import QAAccordion from "./QAAccordion";

const HERO_SLIDES: HeroSlide[] = [
  {
    overline: "Greenhouse The Farmhill · Solo",
    title: "Melon premium hasil budidaya sendiri.",
    ctaLabel: "Lihat pilihan melon",
    ctaHref: "/store/katalog?kategori=melon",
    imageSrc: "/produk/sunray-melon.jpg",
  },
  {
    overline: "Untuk hadiah",
    title: "Hampers melon & buah segar, siap kirim",
    ctaLabel: "Lihat paket & hampers",
    ctaHref: "/store/katalog?kategori=paket",
    imageSrc: "/produk/amaiame-melon.jpg",
  },
  {
    overline: "Segar untuk setiap hari",
    title: "Buah potong dan jus segar untuk dinikmati kapan saja.",
    ctaLabel: "Lihat menu segar",
    ctaHref: "/store/katalog?kategori=buah_potong",
    imageSrc: "/produk/elysia-melon.jpg",
  },
];

const CATEGORY_ROW: { value: string; label: string }[] = [
  { value: "melon", label: "Melon" },
  { value: "buah_potong", label: "Buah Potong" },
  { value: "paket", label: "Paket" },
  { value: "minuman", label: "Minuman" },
  { value: "buah", label: "Buah" },
];


export default async function HomePage() {
  const products = await db.product.findMany({
    where: { status: { in: ["aktif", "habis"] } },
    include: { saleUnits: { include: { stock: true } }, stock: true, photos: { orderBy: { urutan: "asc" }, take: 1 } },
    orderBy: { createdAt: "asc" },
  });
  const catalogProducts = products.flatMap(toCatalogEntries);
  // byId = kartu utama (Perfect / produk biasa); kartu Imperfect dipegang terpisah di bagian "Sale".
  const byId = new Map(catalogProducts.filter((p) => p.variant !== "imperfect").map((p) => [p.id, p]));
  const entryByKey = new Map(catalogProducts.map((p) => [p.entryKey, p]));

  const now = new Date();

  // Terlaris minggu ini — agregat qty 7 hari terakhir dari order valid, fallback kurasi manual kalau data kurang.
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const recentItems = await db.orderItem.findMany({
    where: { order: { createdAt: { gte: sevenDaysAgo }, status: { notIn: ["dibatalkan", "kedaluwarsa"] } } },
    include: { saleUnit: { select: { productId: true } } },
  });
  const salesByProduct = new Map<string, number>();
  for (const item of recentItems) {
    const pid = item.saleUnit.productId;
    salesByProduct.set(pid, (salesByProduct.get(pid) ?? 0) + Number(item.qty));
  }
  const rankedIds = [...salesByProduct.entries()].sort((a, b) => b[1] - a[1]).map(([pid]) => pid);
  const terlaris: CatalogProduct[] = [];
  for (const pid of rankedIds) {
    const p = byId.get(pid);
    if (p && !p.isHabis) terlaris.push(p);
    if (terlaris.length >= 4) break;
  }
  if (terlaris.length < 4) {
    for (const p of catalogProducts) {
      if (terlaris.length >= 4) break;
      if (!p.isHabis && !terlaris.some((t) => t.id === p.id)) terlaris.push(p);
    }
  }
  const terlarisWithRank = terlaris.map((p, i) => ({ ...p, rankBadge: i + 1 }));

  // Pesan lagi — produk dari pesanan pelanggan sebelumnya (hanya kalau sudah login & pernah memesan).
  const customer = await getCurrentCustomer();
  const pesanLagi: CatalogProduct[] = [];
  if (customer) {
    const sebelumnya = await db.orderItem.findMany({
      where: { order: { customerId: customer.id, status: { notIn: ["dibatalkan", "kedaluwarsa"] } } },
      orderBy: { order: { createdAt: "desc" } },
      take: 60,
      select: { saleUnit: { select: { productId: true, grade: true } } },
    });
    const sudah = new Set<string>();
    for (const item of sebelumnya) {
      const pid = item.saleUnit.productId;
      // Pesanan Imperfect kembali ke kartu Imperfect (Sale); selain itu ke kartu utama produknya.
      const key = item.saleUnit.grade === "imperfect" && entryByKey.has(`${pid}:imperfect`) ? `${pid}:imperfect` : pid;
      if (sudah.has(key)) continue;
      sudah.add(key);
      const p = entryByKey.get(key);
      if (p) pesanLagi.push(p);
      if (pesanLagi.length >= 8) break;
    }
  }

  // Baru dipetik hari ini — belum ada field tanggal panen, fallback: produk melon dengan stok > 0.
  const baruDipetik = catalogProducts
    .filter((p) => p.jenisItem === "melon" && p.variant !== "imperfect" && !p.isHabis)
    .map((p) => ({ ...p, caption: `Sisa ${p.stokTersisa} ${p.cheapest?.satuan ?? p.grades?.[0]?.satuan ?? ""}` }));

  // Sale = melon grade Imperfect, kartu terpisah dari Perfect (masukan sales).
  const sale = catalogProducts
    .filter((p) => p.variant === "imperfect" && !p.isHabis)
    .map((p) => ({ ...p, caption: `Sisa ${p.stokTersisa} ${p.cheapest?.satuan ?? ""}`.trim() }));

  const paket = catalogProducts.filter((p) => p.jenisItem === "paket" || p.jenisItem === "paket_melon");
  const minuman = catalogProducts.filter((p) => p.jenisItem === "minuman").map((p) => ({ ...p, hideQuickAdd: true }));

  return (
    <div className="flex flex-col gap-10 sm:gap-14">
      <section className="grid gap-5 md:grid-cols-[1fr_auto] md:items-end">
        <div className="max-w-3xl">
          <p className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--text-brand)] sm:text-[11px]">
            <span className="h-px w-7 bg-[var(--leaf-500)]" />
            The Farmhill Store
          </p>
          <h1 className="max-w-3xl font-serif text-[32px] font-semibold leading-[1.08] tracking-[-0.035em] text-[var(--text-heading)] sm:text-[42px] lg:text-[50px]">
            Buah segar, pilihan baik untuk setiap hari.
          </h1>
          <p className="mt-3 max-w-2xl text-[14px] leading-7 text-[var(--text-muted)] sm:text-[16px]">
            Temukan melon premium hasil budidaya The Farmhill dan beragam buah pilihan untuk melengkapi momen di rumah.
          </p>
        </div>
        <Link
          href="/store/katalog"
          className="inline-flex h-11 w-fit items-center gap-2 rounded-full bg-[var(--surface-brand)] px-5 text-[13px] font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[var(--action-primary-bg-hover)] hover:shadow-md"
        >
          Jelajahi katalog
          <ArrowRight size={16} />
        </Link>
      </section>

      <HeroCarousel slides={HERO_SLIDES} />

      <section className="grid gap-3 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-2xl border border-[var(--border-default)] bg-[var(--surface-card)] px-4 py-4 shadow-[var(--shadow-xs)]">
          <span className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-[var(--surface-brand-soft)] text-[var(--text-brand)]">
            <Leaf size={21} strokeWidth={1.7} />
          </span>
          <div>
            <p className="text-[13px] font-semibold text-[var(--text-heading)]">Melon budidaya sendiri</p>
            <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">Dari greenhouse The Farmhill</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-[var(--border-default)] bg-[var(--surface-card)] px-4 py-4 shadow-[var(--shadow-xs)]">
          <span className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-[var(--surface-brand-soft)] text-[var(--text-brand)]">
            <ShieldCheck size={21} strokeWidth={1.7} />
          </span>
          <div>
            <p className="text-[13px] font-semibold text-[var(--text-heading)]">Pilihan buah beragam</p>
            <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">Termasuk produk dari supplier</p>
          </div>
        </div>
        <Link href={customer ? "/store/checkout" : "/store/katalog"} className="flex items-center gap-3 rounded-2xl border border-[var(--border-default)] bg-[var(--surface-card)] px-4 py-4 shadow-[var(--shadow-xs)] transition hover:border-[var(--border-brand)] hover:shadow-sm">
          <span className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-[var(--surface-brand-soft)] text-[var(--text-brand)]">
            <Truck size={21} strokeWidth={1.7} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-semibold text-[var(--text-heading)]">{customer ? "Atur jadwal pengiriman" : "Lihat katalog produk"}</p>
            <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">{customer ? "Pilih tanggal saat checkout" : "Lihat produk tanpa perlu login"}</p>
          </div>
          <ChevronRight size={17} className="flex-none text-[var(--text-subtle)]" />
        </Link>
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--text-brand)]">Temukan favoritmu</p>
            <h2 className="font-serif text-[25px] font-semibold tracking-[-0.02em] text-[var(--text-heading)] sm:text-[29px]">Jelajahi kategori</h2>
            <p className="mt-1 text-[13px] text-[var(--text-muted)]">Pilih buah dan produk sesuai kebutuhanmu.</p>
          </div>
          <Link href="/store/katalog" className="mb-1 hidden items-center gap-1 text-[13px] font-semibold text-[var(--text-link)] sm:inline-flex">
            Semua produk <ArrowRight size={15} />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {CATEGORY_ROW.map((cat) => {
            const Icon = CATEGORY_ICON[cat.value];
            return (
              <Link
                key={cat.value}
                href={`/store/katalog?kategori=${cat.value}`}
                className="group flex min-h-[116px] items-center gap-3 rounded-2xl border border-[var(--border-default)] bg-[var(--surface-card)] p-3.5 shadow-[var(--shadow-xs)] transition-all hover:-translate-y-0.5 hover:border-[var(--border-brand)] hover:shadow-[var(--shadow-sm)] sm:min-h-[142px] sm:flex-col sm:items-start sm:justify-between sm:p-4"
              >
                <span className="flex h-12 w-12 flex-none items-center justify-center rounded-2xl bg-[var(--surface-brand-soft)] text-[var(--text-brand)] transition-colors group-hover:bg-[var(--surface-active)] sm:h-14 sm:w-14">
                  {Icon && <Icon size={25} strokeWidth={1.5} />}
                </span>
                <span className="flex min-w-0 flex-1 items-center justify-between gap-2 text-[13px] font-semibold text-[var(--text-heading)] sm:w-full">
                  {CATEGORY_LABEL[cat.value] ?? cat.label}
                  <ArrowRight size={15} className="flex-none text-[var(--text-subtle)] transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {pesanLagi.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--text-brand)]">Untuk kamu</p>
              <h2 className="font-serif text-[25px] font-semibold text-[var(--text-heading)] sm:text-[29px]">Pesan lagi</h2>
              <p className="mt-1 text-[13px] text-[var(--text-muted)]">Dari pesanan kamu sebelumnya</p>
            </div>
            <Link href="/store/akun/pesanan" className="mb-1 inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--text-link)]">
              Riwayat <ArrowRight size={14} />
            </Link>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {pesanLagi.map((p) => (
              <ProductCard key={p.entryKey} product={p} className="w-[164px] flex-none sm:w-[190px]" />
            ))}
          </div>
        </section>
      )}

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--text-brand)]">Pilihan pelanggan</p>
            <h2 className="font-serif text-[25px] font-semibold text-[var(--text-heading)] sm:text-[29px]">Terlaris minggu ini</h2>
            <p className="mt-1 text-[13px] text-[var(--text-muted)]">Produk yang paling banyak dipesan dalam 7 hari terakhir.</p>
          </div>
          <Link href="/store/katalog" className="mb-1 inline-flex flex-none items-center gap-1 text-[12px] font-semibold text-[var(--text-link)]">
            Lihat semua <ArrowRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {terlarisWithRank.map((p) => (
            <ProductCard key={p.entryKey} product={p} />
          ))}
        </div>
      </section>

      {baruDipetik.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--text-brand)]">Spesialisasi The Farmhill</p>
              <h2 className="font-serif text-[25px] font-semibold text-[var(--text-heading)] sm:text-[29px]">Melon premium</h2>
              <p className="mt-1 text-[13px] text-[var(--text-muted)]">{baruDipetik.length} pilihan melon tersedia</p>
            </div>
            <Link href="/store/katalog?kategori=melon" className="mb-1 inline-flex flex-none items-center gap-1 text-[12px] font-semibold text-[var(--text-link)]">
              Semua melon <ArrowRight size={14} />
            </Link>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {baruDipetik.map((p) => (
              <ProductCard key={p.entryKey} product={p} className="w-[164px] flex-none sm:w-[190px]" />
            ))}
          </div>
        </section>
      )}

      {sale.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--text-brand)]">Pilihan lebih hemat</p>
              <h2 className="font-serif text-[25px] font-semibold text-[var(--text-heading)] sm:text-[29px]">Sale &amp; imperfect</h2>
              <p className="mt-1 text-[13px] text-[var(--text-muted)]">Melon grade Imperfect dengan harga lebih terjangkau.</p>
            </div>
            <Link href="/store/katalog?kategori=sale" className="mb-1 inline-flex flex-none items-center gap-1 text-[12px] font-semibold text-[var(--text-link)]">
              Lihat semua <ArrowRight size={14} />
            </Link>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {sale.map((p) => (
              <ProductCard key={p.entryKey} product={p} className="w-[164px] flex-none sm:w-[190px]" />
            ))}
          </div>
        </section>
      )}

      {paket.length > 0 && (
        <section className="space-y-4">
          <div>
            <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--text-brand)]">Untuk momen spesial</p>
            <h2 className="font-serif text-[25px] font-semibold text-[var(--text-heading)] sm:text-[29px]">Paket &amp; hampers</h2>
          </div>
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {paket.map((p) => (
              <ProductCard key={p.entryKey} product={p} />
            ))}
          </div>
        </section>
      )}

      {minuman.length > 0 && (
        <section className="space-y-4">
          <div>
            <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--text-brand)]">Kesegaran dalam setiap tegukan</p>
            <h2 className="font-serif text-[25px] font-semibold text-[var(--text-heading)] sm:text-[29px]">Minuman segar</h2>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {minuman.map((p) => (
              <ProductCard key={p.entryKey} product={p} className="w-[164px] flex-none sm:w-[190px]" />
            ))}
          </div>
        </section>
      )}

      <section className="grid gap-4 overflow-hidden rounded-[24px] bg-[var(--surface-brand-soft)] p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-7">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--text-brand)]">Belanja lebih mudah</p>
          <h2 className="mt-2 font-serif text-[22px] font-semibold text-[var(--text-heading)] sm:text-[26px]">Pilih buah favoritmu, tentukan jadwal pengiriman.</h2>
          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-[var(--text-muted)]">
            Pesanan dikemas di Gudang Cinde Barat, Semarang. Ongkir dihitung sales setelah pesanan masuk dan ditampilkan pada rincian sebelum pembayaran.
          </p>
        </div>
        <Link href="/store/katalog" className="inline-flex h-11 w-fit items-center gap-2 rounded-full bg-[var(--action-primary-bg)] px-5 text-[13px] font-semibold text-white transition hover:bg-[var(--action-primary-bg-hover)]">
          Lihat katalog <ArrowRight size={16} />
        </Link>
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--text-brand)]">Kami siap membantu</p>
            <h2 className="font-serif text-[25px] font-semibold text-[var(--text-heading)] sm:text-[29px]">Pertanyaan yang sering masuk</h2>
            <p className="mt-1 text-[13px] text-[var(--text-muted)]">Dijawab sales pada jam 08.00–17.00 WIB.</p>
          </div>
          <Link href="/store/faq" className="mb-1 inline-flex flex-none items-center gap-1 text-[12px] font-semibold text-[var(--text-link)]">
            Lihat semua <ArrowRight size={14} />
          </Link>
        </div>
        <QAAccordion items={FAQ_ITEMS} />
      </section>
    </div>
  );
}


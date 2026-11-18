"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Check, Plus } from "lucide-react";
import { CATEGORY_ICON, formatRupiah } from "@/lib/catalog";
import { useCart } from "@/lib/cart-context";
import type { CatalogProduct } from "@/lib/catalog-query";
import { melonGradeLabel } from "@/lib/melon-grade";
import { joinWaitlist } from "@/lib/actions/waitlist";

export default function ProductCard({ product, className }: { product: CatalogProduct; className?: string }) {
  const router = useRouter();
  const { addItem, isLoggedIn } = useCart();
  const Icon = CATEGORY_ICON[product.jenisItem];
  const [selectedGrade, setSelectedGrade] = useState(product.grades?.[0]?.grade ?? null);
  const [waitlistState, setWaitlistState] = useState<"idle" | "loading" | "done">("idle");
  const [added, setAdded] = useState(false);
  const addedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (addedTimer.current) clearTimeout(addedTimer.current);
  }, []);
  const activeUnit = product.grades ? product.grades.find((g) => g.grade === selectedGrade) ?? product.grades[0] : product.cheapest;

  async function handleKabariSaya(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setWaitlistState("loading");
    const result = await joinWaitlist({ productId: product.id });
    if (!result.ok) {
      if (result.error === "login_required") {
        router.push(`/store/login?next=${encodeURIComponent(product.href)}`);
        return;
      }
      setWaitlistState("idle");
      window.alert("Belum bisa menyimpan pengingat. Coba lagi sebentar lagi.");
      return;
    }
    setWaitlistState("done");
  }

  function handleQuickAdd(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!activeUnit) return;
    // Produk multi-satuan dan melon per-ukuran/per-kg butuh pilihan (satuan / butir vs kg) — lewat halaman detail.
    if ((!product.grades && product.unitCount > 1) || product.perluTimbang) {
      router.push(product.href);
      return;
    }
    if (!isLoggedIn) {
      router.push(`/store/login?next=${encodeURIComponent(product.href)}`);
      return;
    }
    addItem({
      productId: product.id,
      saleUnitId: activeUnit.saleUnitId,
      nama: product.nama,
      satuan: activeUnit.satuan,
      harga: activeUnit.harga,
      minOrder: activeUnit.minOrder,
      qty: activeUnit.minOrder,
      jenisItem: product.jenisItem,
    });
    setAdded(true);
    if (addedTimer.current) clearTimeout(addedTimer.current);
    addedTimer.current = setTimeout(() => setAdded(false), 1350);
  }

  return (
    <Link
      href={product.href}
      className={`fh-product-card group relative flex flex-col overflow-hidden rounded-[20px] border border-[var(--border-default)] bg-[var(--surface-card)] shadow-[var(--shadow-xs)] transition-all duration-200 hover:-translate-y-1 hover:border-[var(--border-brand)] hover:shadow-[var(--shadow-md)] ${className ?? ""}`}
    >
      <div className="relative flex aspect-square items-center justify-center overflow-hidden bg-[var(--surface-sunken)]">
        {product.fotoUrl ? (
          <Image
            src={product.fotoUrl}
            alt={product.nama}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          Icon && <Icon size={42} strokeWidth={1.4} className="text-[var(--text-subtle)]" />
        )}
        {product.variant === "imperfect" && (
          <span className="absolute right-3 top-3 flex h-7 items-center justify-center rounded-full bg-[var(--surface-accent-soft)] px-3 text-[10px] font-bold uppercase tracking-[0.06em] text-[var(--text-accent)] shadow-sm">
            Sale
          </span>
        )}
        {product.rankBadge && (
          <span className="fh-numeric absolute left-3 top-3 flex h-7 min-w-7 items-center justify-center rounded-full bg-[#24472a] px-2 text-[11px] font-bold text-white shadow-sm">
            #{product.rankBadge}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3.5 sm:p-4">
        {product.grades && (
          <div className="flex flex-col gap-1.5" onClick={(e) => e.preventDefault()}>
            <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-[var(--text-subtle)]">Pilih grade</span>
            <div className="flex flex-wrap gap-1.5">
              {product.grades.map((g) => (
                <button
                  key={g.grade}
                  type="button"
                  onClick={() => setSelectedGrade(g.grade)}
                  className={`flex h-7 items-center justify-center rounded-full px-3 text-[10px] font-semibold transition-colors ${
                    selectedGrade === g.grade
                      ? "bg-[var(--surface-brand)] text-white"
                      : "border border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--text-body)] hover:border-[var(--border-brand)]"
                  }`}
                >
                  {melonGradeLabel(g.grade)}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="min-h-[42px]">
          <h3 className="line-clamp-2 text-[13px] font-semibold leading-snug text-[var(--text-heading)] sm:text-[14px]">{product.nama}</h3>
          {(product.caption || product.variant === "imperfect") && (
            <p className="mt-1 line-clamp-1 text-[11px] text-[var(--text-muted)]">{product.caption ?? "Grade Imperfect"}</p>
          )}
        </div>
        {activeUnit && (
          <div className="mt-auto flex items-end justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
            <div className="min-w-0">
              <p className="mb-0.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-[var(--text-subtle)]">Harga mulai</p>
              {activeUnit.harga > 0 ? (
                <p className="fh-numeric text-[14px] font-bold text-[var(--text-brand)] sm:text-[15px]">
                  {formatRupiah(activeUnit.harga)}
                  <span className="ml-1 text-[10px] font-normal text-[var(--text-muted)]">/ {activeUnit.satuan}</span>
                </p>
              ) : (
                <p className="text-[12px] font-medium text-[var(--text-muted)]">Segera hadir</p>
              )}
            </div>
            {!product.isHabis && !product.hideQuickAdd && activeUnit.harga > 0 && (
              <button
                type="button"
                onClick={handleQuickAdd}
                aria-label={added ? "Produk berhasil ditambahkan" : isLoggedIn ? "Tambah ke keranjang" : "Masuk untuk memesan"}
                title={added ? "Berhasil ditambahkan" : isLoggedIn ? "Tambah ke keranjang" : "Masuk untuk memesan"}
                className={`fh-add-button flex h-9 w-9 flex-none items-center justify-center rounded-full bg-[var(--surface-brand)] text-white shadow-sm transition-all hover:scale-105 hover:bg-[var(--action-primary-bg-hover)] ${added ? "is-added" : ""}`}
              >
                {added ? <Check size={18} strokeWidth={2.5} /> : <Plus size={18} strokeWidth={2.25} />}
              </button>
            )}
          </div>
        )}
      </div>

      {product.isHabis && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[var(--surface-card)]/85 p-4 backdrop-blur-[2px]">
          <span className="rounded-full bg-[var(--status-neutral-bg)] px-3 py-1.5 text-[11px] font-semibold text-[var(--status-neutral-fg)]">
            Stok habis
          </span>
          <button
            type="button"
            disabled={waitlistState !== "idle"}
            onClick={handleKabariSaya}
            className="rounded-full border border-[var(--border-brand)] bg-[var(--surface-card)] px-4 py-2 text-[12px] font-semibold text-[var(--text-brand)] shadow-sm transition hover:bg-[var(--surface-brand-soft)] disabled:opacity-70"
          >
            {waitlistState === "done" ? "Diingatkan ✓" : waitlistState === "loading" ? "Memproses…" : "Kabari saya"}
          </button>
        </div>
      )}
    </Link>
  );
}

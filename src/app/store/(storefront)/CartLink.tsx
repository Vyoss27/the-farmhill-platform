"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useCart } from "@/lib/cart-context";

export default function CartLink() {
  const { count, isLoggedIn } = useCart();

  return (
    <Link
      href={isLoggedIn ? "/store/checkout" : `/store/login?next=${encodeURIComponent("/store/checkout")}`}
      aria-label={isLoggedIn ? "Keranjang" : "Masuk untuk memesan"}
      className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--text-body)] shadow-sm transition-all hover:border-[var(--border-brand)] hover:bg-[var(--surface-brand-soft)]"
    >
      <ShoppingCart size={20} strokeWidth={1.75} />
      {count > 0 && (
        <span key={count} className="fh-cart-count absolute -right-1 -top-1 flex h-[19px] min-w-[19px] items-center justify-center rounded-full border-2 border-white bg-[var(--action-primary-bg)] px-1 text-[10px] font-bold text-white" aria-live="polite">
          {count}
        </span>
      )}
    </Link>
  );
}

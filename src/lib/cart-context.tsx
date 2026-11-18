"use client";

import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { melonSizeAvgKg } from "@/lib/melon-size";

export type CartItem = {
  productId: string;
  saleUnitId: string;
  nama: string;
  satuan: string;
  harga: number;
  minOrder: number;
  qty: number;
  jenisItem?: string;
  /** Size melon per-butir (S/M/L/XL/JB) — hanya Grade Perfect. */
  ukuran?: string | null;
  /** Item dijual per-kg tapi qty dihitung per-butir — harga final baru pasti setelah
   * sales timbang berat aktual, jadi tidak ikut dijumlah ke subtotal keranjang. */
  perluTimbang?: boolean;
  /** Mode "kg": kg diminta langsung oleh pelanggan (qty diabaikan). Kalau kosong
   * & perluTimbang true, berarti mode "butir" — qty adalah jumlah buah. */
  kgDiminta?: number;
};

type CartContextValue = {
  isLoggedIn: boolean;
  items: CartItem[];
  addItem: (item: CartItem) => void;
  updateQty: (saleUnitId: string, qty: number) => void;
  updateKg: (saleUnitId: string, kgDiminta: number) => void;
  removeItem: (saleUnitId: string) => void;
  /** Selaraskan keranjang dengan data terbaru dari server: perbarui harga, buang item yang tidak tersedia lagi. */
  syncWithServer: (prices: Record<string, number>, removeIds: string[]) => void;
  clear: () => void;
  count: number;
  subtotal: number;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "farmhill-cart";
const subscribeToHydration = () => () => {};
const getClientHydrationSnapshot = () => true;
const getServerHydrationSnapshot = () => false;

function readStoredCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Data lama/rusak di localStorage tidak boleh membuat halaman error.
    return parsed.filter(
      (i): i is CartItem =>
        !!i &&
        typeof i.saleUnitId === "string" &&
        typeof i.harga === "number" &&
        typeof i.qty === "number" &&
        typeof i.nama === "string",
    );
  } catch {
    // localStorage tidak tersedia atau berisi JSON rusak — keranjang mulai kosong.
    return [];
  }
}

export function CartProvider({ children, isLoggedIn }: { children: React.ReactNode; isLoggedIn: boolean }) {
  const [items, setItems] = useState<CartItem[]>(readStoredCart);
  const hydrated = useSyncExternalStore(
    subscribeToHydration,
    getClientHydrationSnapshot,
    getServerHydrationSnapshot,
  );

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // abaikan — penyimpanan gagal tidak boleh menghentikan alur belanja.
    }
  }, [items, hydrated]);

  function addItem(item: CartItem) {
    setItems((prev) => {
      const existing = prev.find((i) => i.saleUnitId === item.saleUnitId);
      if (existing) {
        return prev.map((i) => {
          if (i.saleUnitId !== item.saleUnitId) return i;
          const sama = (i.kgDiminta !== undefined) === (item.kgDiminta !== undefined);
          if (sama) {
            return item.kgDiminta !== undefined
              ? { ...i, kgDiminta: Math.round(((i.kgDiminta ?? 0) + item.kgDiminta) * 100) / 100 }
              : { ...i, qty: i.qty + item.qty };
          }
          // Mode berbeda (butir vs kg) untuk ukuran yang sama: jangan buang salah satunya diam-diam — gabungkan
          // dalam kg memakai berat rata-rata satu butir ukuran itu (mode kg memang sekadar saran berat).
          const avg = (i.ukuran ? melonSizeAvgKg(i.ukuran) : null) ?? 1;
          const kgLama = i.kgDiminta !== undefined ? i.kgDiminta : i.qty * avg;
          const kgBaru = item.kgDiminta !== undefined ? item.kgDiminta : item.qty * avg;
          return { ...i, kgDiminta: Math.round((kgLama + kgBaru) * 100) / 100 };
        });
      }
      return [...prev, item];
    });
  }

  function updateQty(saleUnitId: string, qty: number) {
    setItems((prev) => prev.map((i) => (i.saleUnitId === saleUnitId ? { ...i, qty } : i)));
  }

  function updateKg(saleUnitId: string, kgDiminta: number) {
    setItems((prev) => prev.map((i) => (i.saleUnitId === saleUnitId ? { ...i, kgDiminta } : i)));
  }

  function removeItem(saleUnitId: string) {
    setItems((prev) => prev.filter((i) => i.saleUnitId !== saleUnitId));
  }

  function syncWithServer(prices: Record<string, number>, removeIds: string[]) {
    setItems((prev) => {
      const next = prev
        .filter((i) => !removeIds.includes(i.saleUnitId))
        .map((i) => (prices[i.saleUnitId] !== undefined && prices[i.saleUnitId] !== i.harga ? { ...i, harga: prices[i.saleUnitId] } : i));
      const berubah = next.length !== prev.length || next.some((i, idx) => i !== prev[idx]);
      return berubah ? next : prev;
    });
  }

  function clear() {
    setItems([]);
  }

  // Sembunyikan isi keranjang sampai hydration selesai agar markup server dan client konsisten.
  const visibleItems = useMemo(() => (hydrated ? items : []), [hydrated, items]);
  const count = useMemo(() => visibleItems.reduce((sum, i) => sum + i.qty, 0), [visibleItems]);
  const subtotal = useMemo(
    () => visibleItems.reduce((sum, i) => (i.perluTimbang ? sum : sum + i.qty * i.harga), 0),
    [visibleItems]
  );

  return (
    <CartContext.Provider value={{ isLoggedIn, items: visibleItems, addItem, updateQty, updateKg, removeItem, syncWithServer, clear, count, subtotal }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart harus dipakai di dalam CartProvider");
  return ctx;
}

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const INTERVAL_MS = 20_000; // seberapa sering data dimuat ulang saat tab admin terlihat
const MIN_GAP_MS = 5_000; // cegah dua refresh beruntun (mis. fokus jendela + tab kembali terlihat bersamaan)

/**
 * Panel admin memuat data dari server saat halaman dibuka, jadi pesanan baru tidak muncul sendiri. Komponen ini
 * memuat ulang data halaman secara berkala (hanya saat tab terlihat dan online) dan saat tab/jendela kembali
 * difokuskan, tanpa mereset isian form yang sedang diketik. Kalau jumlah pesanan "menunggu konfirmasi" bertambah,
 * muncul pemberitahuan.
 */
export default function AutoRefresh({ pendingCount }: { pendingCount: number }) {
  const router = useRouter();
  const lastRun = useRef(0);
  const [seen, setSeen] = useState(pendingCount);
  // Kalau jumlahnya turun (pesanan sudah ditangani), turunkan juga batas "sudah dilihat" supaya pesanan baru
  // berikutnya tetap memunculkan pemberitahuan.
  if (pendingCount < seen) setSeen(pendingCount);

  useEffect(() => {
    function refreshIfVisible() {
      if (document.visibilityState !== "visible" || !navigator.onLine) return;
      const now = Date.now();
      if (now - lastRun.current < MIN_GAP_MS) return;
      lastRun.current = now;
      router.refresh();
    }
    const id = window.setInterval(refreshIfVisible, INTERVAL_MS);
    document.addEventListener("visibilitychange", refreshIfVisible);
    window.addEventListener("focus", refreshIfVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", refreshIfVisible);
      window.removeEventListener("focus", refreshIfVisible);
    };
  }, [router]);

  const baru = pendingCount - seen;
  if (baru <= 0) return null;

  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 top-16 z-30 flex justify-center px-4">
      <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-[var(--border-default)] bg-[var(--status-accent-bg)] px-4 py-2 text-sm text-[var(--status-accent-fg)] shadow-lg">
        <span className="font-semibold">{baru} pesanan baru masuk</span>
        <Link href="/admin/pesanan" onClick={() => setSeen(pendingCount)} className="underline underline-offset-2">
          Lihat
        </Link>
        <button type="button" onClick={() => setSeen(pendingCount)} aria-label="Tutup pemberitahuan" className="text-base leading-none">
          ×
        </button>
      </div>
    </div>
  );
}

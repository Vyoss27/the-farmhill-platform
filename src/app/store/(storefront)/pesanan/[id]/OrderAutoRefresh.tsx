"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

const INTERVAL_MS = 15_000; // seberapa sering status dimuat ulang saat halaman terlihat
const MIN_GAP_MS = 4_000; // cegah dua refresh beruntun (mis. fokus jendela + tab kembali terlihat bersamaan)

/**
 * Halaman pesanan dimuat dari server sekali saat dibuka, jadi perubahan status (pembayaran diverifikasi, diproses,
 * dikirim, selesai) baru tampil setelah di-refresh. Komponen ini memuat ulang data halaman secara berkala (hanya
 * saat tab terlihat dan online) dan saat tab kembali difokuskan — tanpa mereset form upload bukti bayar. Berhenti
 * sendiri begitu pesanan berakhir (`active` = false).
 */
export default function OrderAutoRefresh({ active }: { active: boolean }) {
  const router = useRouter();
  const lastRun = useRef(0);

  useEffect(() => {
    if (!active) return;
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
  }, [active, router]);

  return null;
}

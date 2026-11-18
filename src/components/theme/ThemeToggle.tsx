"use client";

import { Moon, Sun } from "lucide-react";

const THEME_KEY = "the-farmhill-theme";

export default function ThemeToggle() {
  function toggleTheme() {
    const root = document.documentElement;
    const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";

    root.dataset.theme = nextTheme;
    root.style.colorScheme = nextTheme;

    try {
      window.localStorage.setItem(THEME_KEY, nextTheme);
    } catch {
      // Tema tetap berubah untuk sesi saat ini meski penyimpanan browser dibatasi.
    }
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggleTheme}
      aria-label="Ganti mode terang atau gelap"
      title="Ganti mode terang atau gelap"
    >
      <Sun className="theme-toggle-sun" size={18} strokeWidth={1.9} aria-hidden="true" />
      <Moon className="theme-toggle-moon" size={18} strokeWidth={1.9} aria-hidden="true" />
      <span className="sr-only">Ganti tema tampilan</span>
    </button>
  );
}

import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Source_Sans_3, Source_Serif_4, IBM_Plex_Mono, DM_Sans, Fraunces } from "next/font/google";
import Script from "next/script";
import MotionEffects from "@/components/MotionEffects";
import "./globals.css";
import "./company.css";

const sourceSans = Source_Sans_3({
  variable: "--font-source-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  weight: ["500", "600"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: {
    default: "The Farmhill | PT Kebun Bumi Lestari",
    template: "%s | The Farmhill",
  },
  description: "PT Kebun Bumi Lestari — agribisnis melon hidroponik The Farmhill. Kenali perusahaan, fasilitas greenhouse, produk, dan peluang kemitraan.",
  applicationName: "The Farmhill",
};

export const viewport: Viewport = {
  themeColor: "#47713a",
};

const themeInitScript = `(() => {
  try {
    const savedTheme = window.localStorage.getItem("the-farmhill-theme");
    const theme = savedTheme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  } catch {
    document.documentElement.dataset.theme = "light";
  }
})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${sourceSans.variable} ${sourceSerif.variable} ${dmSans.variable} ${fraunces.variable} ${ibmPlexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Script id="farmhill-theme-init" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <MotionEffects />
        {children}
      </body>
    </html>
  );
}

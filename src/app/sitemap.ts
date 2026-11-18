import type { MetadataRoute } from "next";
import { articles } from "@/lib/company-content";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL;
  if (!base) return [];

  const origin = base.replace(/\/$/, "");
  const routes = [
    "",
    "/tentang-kami",
    "/fasilitas-greenhouse",
    "/produk",
    "/akademi",
    "/artikel-kegiatan",
    "/solusi-greenhouse",
    "/hubungi-kami",
    "/store",
    "/store/katalog",
    "/store/promo",
    "/store/faq",
  ];

  return [
    ...routes.map((route) => ({
      url: `${origin}${route}`,
      lastModified: new Date(),
      changeFrequency: route === "" ? "weekly" as const : "monthly" as const,
      priority: route === "" ? 1 : 0.7,
    })),
    ...articles.map((article) => ({
      url: `${origin}/artikel/${article.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
}

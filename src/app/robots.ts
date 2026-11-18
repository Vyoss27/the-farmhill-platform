import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/tentang-kami", "/fasilitas-greenhouse", "/produk", "/akademi", "/artikel-kegiatan", "/artikel/", "/solusi-greenhouse", "/hubungi-kami", "/store", "/store/katalog", "/store/produk/"],
      disallow: ["/admin", "/api", "/store/akun", "/store/checkout", "/store/keranjang", "/store/pesanan", "/store/login", "/store/daftar", "/store/lupa-password", "/store/reset-password", "/store/lengkapi-profil"],
    },
    ...(baseUrl ? { sitemap: `${baseUrl}/sitemap.xml` } : {}),
  };
}

import type { NextConfig } from "next";

const supabaseImageUrl = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL || "https://example.supabase.co");
const supabaseImageProtocol = supabaseImageUrl.protocol.replace(":", "") as "http" | "https";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      {
        protocol: supabaseImageProtocol,
        hostname: supabaseImageUrl.hostname,
        ...(supabaseImageUrl.port ? { port: supabaseImageUrl.port } : {}),
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;

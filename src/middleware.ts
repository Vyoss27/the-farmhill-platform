import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Refresh session Supabase di tiap request supaya cookie auth sales/admin
 * dan pelanggan tidak expired diam-diam. Halaman informasi/katalog tetap publik;
 * checkout dan aksi pesanan memeriksa sesi pelanggan di server.
 */
export async function middleware(request: NextRequest) {

  // Canonicalize legacy storefront URLs to the new /store namespace.
  // Keep old bookmarks working while the public company site owns "/".
  const legacyStorePrefixes = [
    "/login", "/daftar", "/lupa-password", "/reset-password", "/lengkapi-profil",
    "/katalog", "/promo", "/akun", "/pesanan", "/faq", "/chat",
    "/syarat-ketentuan", "/kebijakan-privasi", "/keranjang", "/checkout",
  ];
  const legacyProductDetail =
    request.nextUrl.pathname.startsWith("/produk/") &&
    !request.nextUrl.pathname.split("/").some((part) => /\.(png|jpe?g|gif|webp|svg|ico)$/i.test(part));
  if (legacyProductDetail || legacyStorePrefixes.some((prefix) =>
    request.nextUrl.pathname === prefix || request.nextUrl.pathname.startsWith(`${prefix}/`)
  )) {
    const legacyUrl = request.nextUrl.clone();
    legacyUrl.pathname = `/store${request.nextUrl.pathname}`;
    return NextResponse.redirect(legacyUrl, 308);
  }
  const isAdminPath = request.nextUrl.pathname.startsWith("/admin") && request.nextUrl.pathname !== "/admin/login";
  // Cookie sesi Supabase berawalan "sb-". Pengunjung tanpa cookie itu (mayoritas trafik katalog) tidak punya
  // sesi untuk di-refresh, jadi tidak perlu menunggu satu round-trip ke Supabase di setiap halaman.
  const hasAuthCookie = request.cookies.getAll().some((c) => c.name.startsWith("sb-"));
  if (!hasAuthCookie) {
    if (isAdminPath) {
      const url = request.nextUrl.clone();
      url.pathname = "/store/login";
      return NextResponse.redirect(url);
    }
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && isAdminPath) {
    const url = request.nextUrl.clone();
    url.pathname = "/store/login";
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  // Semua halaman (bukan aset statis/api) supaya cookie sesi basi ikut
  // dibersihkan & sesi di-refresh; guard redirect tetap hanya untuk /admin.
  matcher: ["/((?!_next/static|_next/image|api|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|gif|webp|ico)$).*)"],
};

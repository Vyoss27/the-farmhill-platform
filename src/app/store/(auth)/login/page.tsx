"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Lock, Mail, MapPin, Eye, EyeOff, Leaf } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { getLoginDestination } from "@/lib/actions/login-destination";

// Tombol Google hanya ditampilkan setelah provider diaktifkan di Supabase.
const GOOGLE_ENABLED = process.env.NEXT_PUBLIC_GOOGLE_LOGIN === "true";

const fieldClass =
  "h-[50px] w-full rounded-xl border border-[var(--border-default)] bg-[var(--surface-sunken)] pl-11 pr-11 text-[15px] text-[var(--text-body)] outline-none transition-[border-color,box-shadow,background-color] placeholder:text-[var(--text-subtle)] focus:border-[var(--border-focus)] focus:bg-[var(--surface-card)] focus:shadow-[var(--shadow-focus)]";

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-[calc(100svh-4rem)]" aria-busy="true" />}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(() =>
    searchParams.get("error") === "google"
      ? "Masuk dengan Google gagal. Coba lagi, atau masuk dengan email."
      : null,
  );
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  // Tujuan awal dibaca langsung dari query string agar alur pemesanan tetap dilanjutkan setelah login.
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createClient({ rememberMe });
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });

    if (signInError) {
      setLoading(false);
      setError(
        signInError.message.includes("Email not confirmed")
          ? "Email belum dikonfirmasi — cek link yang dikirim saat daftar."
          : "Email atau password salah."
      );
      return;
    }

    const destination = await getLoginDestination(nextPath);
    // Navigasi penuh memastikan cookie sesi ikut terbawa pada request server pertama.
    window.location.href = destination;
  }

  async function handleGoogle() {
    setError(null);
    setGoogleLoading(true);
    const supabase = createClient({ rememberMe });
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback${nextPath ? `?next=${encodeURIComponent(nextPath)}` : ""}`,
      },
    });
    if (oauthError) {
      setGoogleLoading(false);
      setError("Masuk dengan Google belum bisa dipakai. Coba masuk dengan email.");
    }
  }

  return (
    <div className="min-h-[calc(100svh-4rem)] lg:grid lg:grid-cols-[minmax(0,1.12fr)_minmax(430px,.88fr)]">
      {/* Visual utama desktop: komposisi seimbang, foto tidak dipotong lingkaran. */}
      <section className="relative hidden overflow-hidden bg-[#24472a] px-8 py-9 text-[#fffdf8] lg:flex lg:flex-col xl:px-12 2xl:px-16">
        <div className="pointer-events-none absolute -right-32 -top-36 h-[520px] w-[520px] rounded-full border border-white/[0.08]" />
        <div className="pointer-events-none absolute -bottom-44 -left-40 h-[520px] w-[520px] rounded-full border border-white/[0.08]" />

        <div className="relative z-10 flex items-center justify-between gap-5">
          <div className="inline-flex rounded-xl bg-[#fbf7ef] px-4 py-3 shadow-lg shadow-black/10">
            <Image src="/logo-farmhill-store.png" alt="The Farmhill Store" width={2368} height={1004} priority className="h-auto w-[174px]" />
          </div>
          <span className="rounded-full border border-white/20 px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/75">
            Fresh from Semarang
          </span>
        </div>

        <div className="relative z-10 my-auto grid grid-cols-[minmax(0,.88fr)_minmax(0,1.12fr)] items-center gap-4 xl:gap-8">
          <div className="max-w-[34ch]">
            <p className="mb-4 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#c8dda9]">
              <Leaf size={15} /> The Farmhill Store
            </p>
            <h2 className="font-serif text-[clamp(2.1rem,3.3vw,3.65rem)] leading-[1.08] tracking-[-0.035em] text-[#fffdf8]">
              Kesegaran pilihan, langsung dari The Farmhill.
            </h2>
            <p className="mt-5 max-w-[31ch] text-[14px] leading-7 text-white/75">
              Melon premium dan pilihan buah segar untuk menemani keseharian Anda.
            </p>
            <p className="mt-7 flex items-center gap-2 text-[12px] font-medium text-[#d7e6c9]">
              <MapPin size={15} /> Gudang Cinde Barat, Semarang
            </p>
          </div>

          <div className="relative mx-auto aspect-[4/5] w-full max-w-[390px] overflow-hidden rounded-[30px] border border-white/20 bg-[#e8e7e3] p-2 shadow-[0_28px_70px_rgba(0,0,0,.24)]">
            <Image
              src="/produk/sunray-melon.jpg"
              alt="Melon premium The Farmhill"
              fill
              priority
              sizes="(min-width: 1280px) 390px, 32vw"
              className="object-contain"
            />
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-5 text-[11px] text-white/55">
          <span>PT Kebun Bumi Lestari</span>
          <span>Taste Better, Live Healthier</span>
        </div>
      </section>

      {/* Form login */}
      <section className="flex min-w-0 flex-col justify-center bg-[var(--surface-app)] px-4 py-6 sm:px-7 sm:py-9 lg:px-8 xl:px-12 2xl:px-16">
        <div className="mx-auto w-full max-w-[440px]">
          {/* Header visual ringkas untuk layar kecil. */}
          <div className="mb-5 grid grid-cols-[minmax(0,1fr)_104px] items-center gap-3 rounded-[24px] bg-[#24472a] p-4 text-white shadow-[0_12px_30px_rgba(36,71,42,.12)] lg:hidden">
            <div>
              <div className="mb-3 inline-flex rounded-lg bg-[#fbf7ef] px-2.5 py-2">
                <Image src="/logo-farmhill-store.png" alt="The Farmhill Store" width={2368} height={1004} priority className="h-auto w-[126px]" />
              </div>
              <p className="max-w-[24ch] font-serif text-[21px] leading-[1.15] tracking-[-0.02em]">
                Melon premium dan buah segar pilihan.
              </p>
              <p className="mt-2 text-[11px] text-white/70">Cinde Barat, Semarang</p>
            </div>
            <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-white/20 bg-[#e8e7e3]">
              <Image src="/produk/sunray-melon.jpg" alt="Melon premium The Farmhill" fill priority sizes="104px" className="object-contain" />
            </div>
          </div>

          <div className="mb-5 hidden lg:block">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--text-brand)]">Akun pelanggan</p>
            <h1 className="mt-2 font-serif text-[34px] font-semibold leading-[1.12] tracking-[-0.025em] text-[var(--text-heading)]">
              Selamat datang kembali
            </h1>
            <p className="mt-2 text-[14px] leading-6 text-[var(--text-muted)]">
              Masuk untuk melanjutkan pemesanan buah segar dari The Farmhill Store.
            </p>
          </div>

          <div className="rounded-[26px] border border-[var(--border-default)] bg-[var(--surface-card)] p-5 shadow-[0_12px_36px_rgba(32,59,41,.06)] sm:p-7">
            <div className="mb-5 lg:hidden">
              <h1 className="font-serif text-[27px] font-semibold leading-tight tracking-[-0.02em] text-[var(--text-heading)]">
                Selamat datang kembali
              </h1>
              <p className="mt-1.5 text-[13px] leading-5 text-[var(--text-muted)]">
                Masuk untuk melanjutkan pemesanan Anda.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="relative">
                <label htmlFor="email" className="mb-1.5 block text-[12px] font-semibold text-[var(--text-body)]">Email</label>
                <div className="relative">
                  <Mail size={18} strokeWidth={1.75} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-subtle)]" />
                  <input
                    id="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="nama@email.com"
                    aria-label="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={fieldClass}
                  />
                </div>
              </div>

              <div className="relative">
                <label htmlFor="password" className="mb-1.5 block text-[12px] font-semibold text-[var(--text-body)]">Password</label>
                <div className="relative">
                  <Lock size={18} strokeWidth={1.75} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-subtle)]" />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    placeholder="Masukkan password"
                    aria-label="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={fieldClass}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[var(--text-subtle)] transition-colors hover:text-[var(--text-body)]"
                  >
                    {showPassword ? <EyeOff size={18} strokeWidth={1.75} /> : <Eye size={18} strokeWidth={1.75} />}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5">
                <label className="flex items-center gap-2 text-[13px] text-[var(--text-body)]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-[var(--border-default)] accent-[var(--leaf-600)]"
                  />
                  Tetap masuk
                </label>
                <Link href="/store/lupa-password" className="text-[13px] font-semibold text-[var(--text-link)] transition-colors hover:text-[var(--text-link-hover)]">
                  Lupa password?
                </Link>
              </div>

              {error && (
                <p role="alert" className="rounded-xl bg-[var(--status-danger-bg)] px-3.5 py-3 text-[13px] leading-5 text-[var(--status-danger-fg)]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading || googleLoading}
                className="group mt-1 inline-flex h-[50px] items-center justify-center gap-2 rounded-xl bg-[var(--action-primary-bg)] text-[14px] font-semibold text-[var(--text-on-brand)] shadow-sm transition-[background-color,transform,box-shadow] hover:bg-[var(--action-primary-bg-hover)] hover:shadow-md active:scale-[.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Memproses…" : "Masuk ke akun"}
                {!loading && <ArrowRight size={17} className="transition-transform group-hover:translate-x-0.5" />}
              </button>
            </form>

            {GOOGLE_ENABLED && (
              <>
                <div className="my-5 flex items-center gap-3 text-[12px] text-[var(--text-subtle)]">
                  <span className="h-px flex-1 bg-[var(--border-default)]" />
                  atau lanjutkan dengan
                  <span className="h-px flex-1 bg-[var(--border-default)]" />
                </div>
                <button
                  type="button"
                  onClick={handleGoogle}
                  disabled={loading || googleLoading}
                  className="flex h-12 w-full items-center justify-center gap-2.5 rounded-xl border border-[var(--border-default)] bg-[var(--surface-card)] text-[14px] font-semibold text-[var(--text-body)] transition-colors hover:border-[var(--border-strong)] disabled:opacity-60"
                >
                  <GoogleLogo />
                  {googleLoading ? "Mengalihkan…" : "Lanjutkan dengan Google"}
                </button>
              </>
            )}

            <p className="mt-5 text-center text-[13px] text-[var(--text-muted)]">
              Belum punya akun?{" "}
              <Link
                href={nextPath ? `/store/daftar?next=${encodeURIComponent(nextPath)}` : "/store/daftar"}
                className="font-semibold text-[var(--text-link)] transition-colors hover:text-[var(--text-link-hover)]"
              >
                Daftar sekarang
              </Link>
            </p>
          </div>

          <p className="mt-5 text-center text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-subtle)]">
            PT Kebun Bumi Lestari · The Farmhill Store Semarang
          </p>
        </div>
      </section>
    </div>
  );
}

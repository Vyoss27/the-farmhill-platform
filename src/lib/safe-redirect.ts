/** Batasi tujuan setelah login ke halaman internal storefront agar tidak menjadi open redirect. */
export function safeStoreNextPath(next: string | null | undefined): string | null {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.includes('\\')) return null;

  try {
    const base = 'https://farmhill.invalid';
    const target = new URL(next, base);
    if (target.origin !== base) return null;
    if (target.pathname !== '/store' && !target.pathname.startsWith('/store/')) return null;
    if ([
      '/store/login',
      '/store/daftar',
      '/store/lupa-password',
      '/store/reset-password',
      '/store/lengkapi-profil',
    ].includes(target.pathname)) return null;
    return `${target.pathname}${target.search}${target.hash}`;
  } catch {
    return null;
  }
}

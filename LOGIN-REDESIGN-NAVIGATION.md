# Login Redesign & Navigation Update

This update improves the customer authentication experience and makes the company website reachable from the Store at all viewport sizes.

## Login redesign

- Rebalanced the desktop split layout so the promotional copy and melon image have dedicated, proportional columns.
- Replaced the cropped circular melon image with a contained image frame.
- Added a compact mobile visual header with a smaller product image.
- Added visible field labels, clearer input states, and a more focused login card.
- Preserved Supabase email/password authentication, optional Google sign-in, password visibility, remember-me behavior, forgot-password flow, and post-login destination handling.
- Preserved the shared dark/light theme control.

## Return navigation

- Added a persistent `Kembali ke Website Utama` link in the shared authentication header. It appears on login, registration, forgot-password, reset-password, and complete-profile screens.
- Added `Website utama` to the sticky desktop Store navigation.
- Added a compact `Web utama` link to the Store header on mobile.
- Kept the Store footer's company-profile link.

## Files updated

- `src/app/store/(auth)/layout.tsx`
- `src/app/store/(auth)/login/page.tsx`
- `src/app/store/(auth)/daftar/page.tsx`
- `src/app/store/(auth)/lupa-password/page.tsx`
- `src/app/store/(auth)/reset-password/page.tsx`
- `src/app/store/(auth)/lengkapi-profil/page.tsx`
- `src/app/store/(storefront)/layout.tsx`

## Validation

- TypeScript/TSX transpile syntax check passed for all seven updated files.
- A full Next.js production build was not run in this environment because dependency installation timed out.

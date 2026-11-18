# Lint fixes in v6

This update addresses the ESLint findings reported from v5 without changing the visual design or the intended customer/admin workflows:

- Reworded the JSX text containing quoted stock-menu labels.
- Read `next` and OAuth error query parameters with `useSearchParams`, wrapped in `Suspense`, instead of synchronously updating React state in effects.
- Initialized the cart from localStorage with a guarded lazy initializer; used `useSyncExternalStore` to expose the stored cart only after hydration, avoiding a server/client markup mismatch.
- Scheduled the initial payment countdown tick asynchronously and cleaned up both timers.
- Replaced internal `window.location.href` navigation in logout buttons with Next.js router navigation.
- Removed unused icon imports and an obsolete ESLint suppression; expressed the Prisma relation payload as an inline type.

Run `npm run lint`, `npm run typecheck`, and `npm run build` locally before deployment. The archive was structurally validated, but a complete lint/build run could not be completed in the packaging environment because dependency installation timed out.

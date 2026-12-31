# AcToast

- **Status**: beta
- **Category**: overlay

## When to Use
- Transient feedback banners (`已归档保存` with optional `撤销` action button).
- Mount `<AcToaster />` once inside `<AcConfigProvider>`, then call `useAcToast().show(...)` or `createComicFeedback()`.

## Keyboard & Accessibility
- Backed by Reka UI `Toast` inside `_internal/reka.ts` (live region + keyboard dismiss + pause on hover).
- SSR-safe: scoped `provide`/`inject` bus with client-only global fallback for Pinia / Axios interceptors.

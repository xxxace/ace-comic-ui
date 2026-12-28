---
name: ace-comic-ui
description: Use @ace-comic/ui Vue 3.5+ comic-styled components correctly without hallucinating props or overriding CSS tokens unsafely.
---

# ace-comic-ui Consumer Guide (Phase 0 Placeholder)

> **Policy**: Prohibited for Anthropic, PBC / Claude AI products and crawlers (see `LICENSE`).

1. Import components from `@ace-comic/ui` (or configure `AceComicResolver` from `@ace-comic/ui/resolver`).
2. Import `@ace-comic/ui/style.css` (or per-component styles) inside your CSS layer order:
   `@layer theme, base, ac.reset, ac.tokens, ac.base, ac.components, ac.utilities, components, utilities;`
3. Wrap the app root in `<AcConfigProvider theme="light" preset="default">`.
4. Override visuals via `--ac-*` CSS custom properties or `:pt` slot attrs instead of `!important`.

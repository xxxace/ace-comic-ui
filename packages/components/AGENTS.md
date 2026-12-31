# packages/components — Local Agent Rules

Read root `AGENTS.md` first. These rules apply to all code inside `packages/components/`.

## Component Structure (required per component `<name>/`)

- `SPEC.md` — Pre-implementation contract in Simplified Chinese (default docs language): status, API intent, when to use / avoid, a11y keyboard map
- `SPEC.en.md` — English mirror of `SPEC.md` (kept in sync; docs site serves it under `/en/`)
- `index.ts` — Flat named exports (`AcXxx`, props/emits/pt types)
- `<name>.vue` — `<script setup lang="ts">` implementation (section order: `<script>` -> `<template>` -> `<style>`)
- `<name>.types.ts` — Explicit Props / Emits / Slots / PT / Expose types
- `<name>.css` — Pure modern CSS inside `@layer ac.components` using BEM (`.ac-<name>`) and `--ac-*` tokens
- `demos/` — Single source of truth `.vue` examples (shared by Playground, Docs, `llms.txt`, and typecheck)
- `<name>.test.ts` — Vitest tests (rendering, keyboard/a11y, state transitions, SSR safety)

## Hard Constraints

- Only import `reka-ui` inside `src/_internal/` or explicitly reviewed wrapper modules (enforced by ESLint).
- Expose dual-layer APIs for interactive components: ergonomic high-level `<AcDialog>` + flat composable primitives (`AcDialogRoot`, `AcDialogTrigger`, `AcDialogContent`, ...).
- Always wrap outer components with `inheritAttrs: false` when forwarding attrs to inner native elements.
- Never use `<style src="...">`, Sass/Less syntax, or `!important`.
- Never animate `box-shadow` continuously; animate `transform` / `opacity` and guard motion with `@media (prefers-reduced-motion: reduce)`.
- Follow `docs/MOTION-AND-STATES.md` (ADR-0007) for multi-phase state machines, asymmetric layered decay, cloud-puff decomposition, cel-shaded debris, and energy-tier feedback.
- Wrap hover displacements in `@media (hover: hover) and (pointer: fine)` and keep solid `border` for `forced-colors: active`.
- Avoid raw hex colors in component CSS — reference semantic/component `--ac-*` variables (`pnpm verify:repo` checks this).
- Never access `window` / `document` / `matchMedia` at module top level.

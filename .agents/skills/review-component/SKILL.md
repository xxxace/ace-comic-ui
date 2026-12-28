---
name: review-component
description: Audit an ace-comic-ui component against architecture, a11y, CSS layer, performance, and Vapor Mode guardrails.
---

# Review Component Checklist

- Check SFC uses `<script setup lang="ts">` with order `<script>` -> `<template>` -> `<style>`.
- Verify no `reka-ui` imports outside `src/_internal/` (or approved adapters).
- Verify no `any`, `@ts-ignore`, `eslint-disable`, `v-html` on untrusted data, or `slots.default()` VNode inspection.
- Verify CSS lives in `@layer ac.components`, uses `--ac-*` tokens (no raw hex / `!important` / `<style src>` / Sass).
- Verify motion honors `prefers-reduced-motion`, hover moves sit inside `@media (hover: hover) and (pointer: fine)`, and solid borders remain in `forced-colors: active`.
- Verify SSR safety (no top-level `window`/`document`/`matchMedia`).
- Verify `demos/*.vue` compile under `vue-tsc` and unit/browser tests pass.

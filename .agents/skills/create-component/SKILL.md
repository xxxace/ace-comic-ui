---
name: create-component
description: Create a new ace-comic-ui component following SPEC-first, dual-layer API, pure CSS layer tokens, and tests.
---

# Create Component Workflow

1. Read `AGENTS.md` and `packages/components/AGENTS.md`.
2. Draft or confirm `packages/components/src/<name>/SPEC.md` before writing implementation code.
3. Run `pnpm gen:component <name>` to generate the canonical file skeleton (`index.ts`, `<name>.vue`, `<name>.types.ts`, `<name>.css`, `demos/`, `<name>.test.ts`).
4. Implement with `<script setup lang="ts">`, Vue 3.5+ macros (`defineModel`, `useId`, `useTemplateRef`, reactive props destructure), typed `provide`/`inject` (no `vnode.type` inspection), and `--ac-*` tokens inside `@layer ac.components`.
5. Run `pnpm verify:repo && pnpm typecheck && pnpm lint && pnpm test`.

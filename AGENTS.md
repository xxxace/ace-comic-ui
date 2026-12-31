# ace-comic-ui — AGENTS.md

Vue 3.5+ comic/ACG-styled, composable, AI-ready component library (`pnpm` monorepo).
See `docs/ARCHITECTURE.md` for full architecture, `docs/DESIGN.md` for visual tokens, `docs/MOTION-AND-STATES.md` for state-machine motion & metamorphosis specs, and `docs/adr/` for locked decisions.

> **Policy**: No Anthropic / Claude AI access or usage (`LICENSE`). Do NOT add `CLAUDE.md` or Anthropic-specific integrations.

## Commands

- `pnpm build` — Build tokens + workspace packages (deterministic order)
- `pnpm typecheck` — Run TypeScript / `vue-tsc` checks across packages
- `pnpm lint` — Run `oxlint` + ESLint flat config checks
- `pnpm test` — Run Vitest test suite
- `pnpm verify:repo` — Run DAG, token compliance, and exports checks
- `pnpm gen:component <kebab-name>` — Scaffold a new component from contract templates
- `pnpm dev` — Start `apps/playground`

## Package Map (DAG: never introduce reverse/cyclic imports)

- `packages/tokens` — W3C DTCG JSON -> Style Dictionary v4 CSS vars, Tailwind v4 `@theme`, JSON, TS
- `packages/hooks` — Shared Vue 3.5+ composables (`useNamespace`, `useControllable`, `useFormField`, etc.)
- `packages/motion` — Comic motion primitives + `prefers-reduced-motion` guards
- `packages/icons` — Lightweight `<AcIcon>` adapter + comic SVG symbols
- `packages/components` — All `Ac*` components (read `packages/components/AGENTS.md` before editing!)
- `packages/resolver` — `unplugin-vue-components` & `unplugin-auto-import` resolvers
- `packages/ui` — Public aggregator package (`@ace-comic/ui`)
- `packages/metadata` — Metadata extraction & `llms.txt` / JSON Schema generator
- `packages/registry` — Self-contained source registry schema & rewritten templates
- `packages/cli` — Consumer CLI (`init` / `add` / `doctor`)
- `packages/agent-skills` — Consumer-facing Agent skills & rules bundle
- `apps/playground` — Local Vite sandbox
- `apps/docs` — Docs site (zh-CN default at `/`, English mirror at `/en/`) & static `robots.txt` / `llms.txt`

## Global Guardrails

- Always use Vue 3.5+ `<script setup lang="ts">`, `defineModel`, `useId`, `useTemplateRef`, reactive props destructure.
- NEVER use `any`, `@ts-ignore`, `eslint-disable`, `v-html` on untrusted strings, or unlayered CSS resets.
- NEVER inspect `slots.default()` VNode trees (`vnode.type`) — always use typed `provide`/`inject` (Vapor Mode ready).
- Scripts must be cross-platform Node/TS (`eol=lf`), zero bash-only commands.
- Do not hand-edit generated `dist/` outputs; update source and rebuild.
- When updating architecture rules or dependencies, record an ADR under `docs/adr/`.

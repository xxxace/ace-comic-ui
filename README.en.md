<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/readme/hero-dark.webp" />
    <source media="(prefers-color-scheme: light)" srcset=".github/assets/readme/hero-light.webp" />
    <img src=".github/assets/readme/hero-light.webp" alt="ace-comic-ui docs homepage (light): headline, quick-start actions and live interactive preview panel" width="100%" />
  </picture>
</p>

<h1 align="center">ace-comic-ui</h1>

<p align="center">Comic-styled · Composable · AI-ready UI component library for Vue 3.5+</p>

<p align="center"><a href="./README.md">简体中文</a> · English</p>

<p align="center">
  <a href="https://www.npmjs.com/package/ace-comic-ui"><img src="https://img.shields.io/npm/v/ace-comic-ui?color=2563EB&logo=npm" alt="npm version" /></a>
  <a href="https://github.com/xxxace/ace-comic-ui/actions/workflows/ci.yml"><img src="https://github.com/xxxace/ace-comic-ui/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI status" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-Source--Available-0D0E14" alt="License: Source-Available" /></a>
  <a href="https://xxxace.github.io/ace-comic-ui/en/"><img src="https://img.shields.io/badge/Docs-online-2563EB" alt="Online docs" /></a>
  <a href="https://vuejs.org/"><img src="https://img.shields.io/badge/Vue-%E2%89%A53.5-42B883?logo=vuedotjs&logoColor=white" alt="Vue 3.5+" /></a>
  <a href="./docs/COMPONENTS.md"><img src="https://img.shields.io/badge/Components-60-2563EB" alt="60 components" /></a>
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="https://xxxace.github.io/ace-comic-ui/en/">Docs</a> ·
  <a href="https://xxxace.github.io/ace-comic-ui/en/llms.txt">llms.txt</a> ·
  <a href="./docs/COMPONENTS.md">Components</a> ·
  <a href="./docs/DESIGN.md">Design system</a> ·
  <a href="./docs/ARCHITECTURE.md">Architecture</a>
</p>

<p align="center"><sub>Usage restriction: Anthropic and Claude AI products, models, agents and crawlers may not access, crawl or use this repository; see <a href="./LICENSE">LICENSE</a>.</sub></p>

> [!TIP]
> **`v0.1.0` is live on npm**: install directly with `pnpm add ace-comic-ui` ([ace-comic-ui](https://www.npmjs.com/package/ace-comic-ui)). Online docs: <https://xxxace.github.io/ace-comic-ui/en/> (Chinese default at the site root). All 60 components are implemented and each ships with `SPEC.md` / `SPEC.en.md` and tests; their status is `beta` (`AcConfigProvider` is `alpha`), and public APIs may still evolve during `0.x`.

## Why ace-comic-ui

- **Comics are the design language, not a skin.** Thirteen comic primitives and controls (`AcPanel`, `AcSpeechBubble`, `AcHalftone`, `AcSpeedLines`, `AcOnomatopoeia`, `AcImpactBurst`, `AcSticker`, `AcKnob`, `AcSlideConfirm`, `AcLikeButton`, `AcVoicePulse`, `AcCountdown`, `AcKeypad`) sit alongside ink outlines, hard offset shadows and state-machine-driven motion, forming a composable comic control system rather than recolored buttons.
- **Dual-layer API: ready-made or fully composable.** Use semantic, drop-in components such as `AcDialog`, or assemble the headless primitives yourself (`AcDialogRoot` / `AcDialogTrigger` / `AcDialogContent`). The interaction and accessibility foundation is Reka UI; components target WCAG 2.2 AA, and browser tests include axe-core scans.
- **Styling with zero Tailwind lock-in.** W3C DTCG tokens compile through Style Dictionary into plain CSS variables + `@layer` + BEM. Four presets and light/dark themes are built in, with an optional Tailwind v4 `@theme` entry. Existing apps can adopt components incrementally without migrating their styling stack.
- **One source of truth for humans and AI agents.** `vue-component-meta` generates `component-manifest.json`, `web-types.json`, `llms.txt`, `llms-full.txt` and raw Markdown docs per component straight from Vue SFC types. `AceComicResolver` enables on-demand imports with automatic style injection for `unplugin-vue-components`.

## In action

<p align="center">
  <img src=".github/assets/readme/showcase-docs.webp" alt="VitePress component page for AcButton, with live examples and auto-generated API reference" width="100%" />
</p>

Component docs, live examples and API references are generated from source: change the SFC types, rerun `pnpm docs:dev`, and the pages plus raw Markdown update together.

<p align="center">
  <img src=".github/assets/readme/showcase-playground.webp" alt="Interactive comic playground on the docs homepage: six playable primitive cards including impact confirm, loading-to-result morph and torn card" width="100%" />
</p>

The docs homepage includes a live interactive preview and six playable primitive cards; `pnpm dev` also starts a standalone Playground with Motion Lab.

## Quick start

**Requirements:** Node.js ≥ 22, pnpm ≥ 10.

Read the docs online: <https://xxxace.github.io/ace-comic-ui/en/> (Chinese default: <https://xxxace.github.io/ace-comic-ui/>).

### Use it in your project

```bash
pnpm add ace-comic-ui
# or npm install ace-comic-ui / yarn add ace-comic-ui
```

Register all components (for global TS template types, add `/// <reference types="ace-comic-ui/volar" />` to `src/vite-env.d.ts`):

```ts
import { createApp } from 'vue'
import AceComicUI from 'ace-comic-ui'
import App from './App.vue'

import 'ace-comic-ui/reset.css'
import 'ace-comic-ui/style.css'

createApp(App).use(AceComicUI).mount('#app')
```

Import on demand (per-component CSS excludes design tokens, so import `ace-comic-ui/tokens.css` once; `reset.css` is optional):

```vue
<script setup lang="ts">
import { AcButton, AcConfigProvider } from 'ace-comic-ui'

import 'ace-comic-ui/reset.css'
import 'ace-comic-ui/tokens.css'
import 'ace-comic-ui/button/style.css'
import 'ace-comic-ui/config-provider/style.css'
</script>

<template>
  <AcConfigProvider theme="light" preset="default">
    <AcButton variant="primary">必杀确认</AcButton>
  </AcConfigProvider>
</template>
```

> When using `unplugin-vue-components` with `AceComicResolver()` from `ace-comic-ui/resolver`, import `ace-comic-ui/tokens.css` once in your entry file as well (see [Getting Started](https://xxxace.github.io/ace-comic-ui/en/guide/getting-started)).

### Run it from the repo

```bash
git clone https://github.com/xxxace/ace-comic-ui.git
cd ace-comic-ui
pnpm install
pnpm dev        # Playground (with Motion Lab)
pnpm docs:dev   # VitePress docs site (Chinese default, English mirror at /en/)
```

`pnpm docs:dev` builds the metadata packages first and then starts the docs site. Open the local URL printed in your terminal.

## Component map

| Category                | Count  | Components                                                                                                                                                                           |
| ----------------------- | :----: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Core `core`             |   6    | `AcButton` `AcBadge` `AcTag` `AcCard` `AcDivider` `AcConfigProvider`                                                                                                                 |
| Comic `comic`           |   13   | `AcPanel` `AcSpeechBubble` `AcHalftone` `AcSpeedLines` `AcOnomatopoeia` `AcImpactBurst` `AcSticker` `AcKnob` `AcSlideConfirm` `AcLikeButton` `AcVoicePulse` `AcCountdown` `AcKeypad` |
| Form `form`             |   15   | `AcForm` `AcField` `AcInput` `AcTextarea` `AcCheckbox` `AcSwitch` `AcRadioGroup` `AcSelect` `AcCombobox` `AcSegmented` `AcNumberInput` `AcSlider` `AcRating` `AcPinInput` `AcUpload` |
| Overlay `overlay`       |   7    | `AcDialog` `AcAlertDialog` `AcDrawer` `AcDropdownMenu` `AcPopover` `AcTooltip` `AcToast`                                                                                             |
| Navigation `navigation` |   6    | `AcTabs` `AcAccordion` `AcBreadcrumb` `AcPagination` `AcSteps` `AcCommand`                                                                                                           |
| Feedback `feedback`     |   6    | `AcAlert` `AcProgress` `AcSpinner` `AcSkeleton` `AcEmpty` `AcResult`                                                                                                                 |
| Data `data`             |   5    | `AcAvatar` `AcImage` `AcLightbox` `AcList` `AcTable`                                                                                                                                 |
| Layout `layout`         |   2    | `AcComicGrid` `AcStrip`                                                                                                                                                              |
| **Total**               | **60** | 59 `beta` · 1 `alpha` (`AcConfigProvider`)                                                                                                                                           |

See [`docs/COMPONENTS.md`](./docs/COMPONENTS.md) for cluster planning, reference-control mapping and per-component notes; full API docs and examples are generated by `pnpm docs:dev` and served in the docs site.

## Themes & tokens

- **4 presets × 2 modes:** `default` (electric cobalt), `crimson`, `cyber`, `mono`, each with `light` / `dark`. Set them through `AcConfigProvider`'s `preset` and `theme` props, or via `data-ac-preset` / `data-theme` on the root element.
- **Single token source:** W3C DTCG JSON under `packages/tokens/src` compiles through Style Dictionary v5 into CSS variables, Tailwind v4 `@theme`, JSON and TS.
- **Named cascade layers:** every component style lives in `@layer`; declare the order once in the host app, with no `!important` overrides when coexisting with Tailwind v4:

```css
/* ace-comic-ui only */
@layer ac.reset, ac.tokens, ac.base, ac.components, ac.utilities;

/* Coexisting with Tailwind v4 */
@layer theme, base, ac.reset, ac.tokens, ac.base, ac.components, ac.utilities, components, utilities;
```

See [`docs/DESIGN.md`](./docs/DESIGN.md) and [`docs/MOTION-AND-STATES.md`](./docs/MOTION-AND-STATES.md) for palette, contrast and motion specs.

## Built for AI coding

Component APIs, docs and agent artifacts share one source:

```text
Vue SFC types ──vue-component-meta──▶ component-manifest.json / web-types.json
                                   ├─▶ docs pages (zh / en) and raw Markdown per component
                                   └─▶ llms.txt / llms-full.txt (zh / en)
```

| Artifact                    | Purpose                                                                                      |
| --------------------------- | -------------------------------------------------------------------------------------------- |
| `component-manifest.json`   | Machine-readable props / events / slots / exposed for every component                        |
| `web-types.json`            | Web Types completions for IDEs                                                               |
| `llms.txt`, `llms-full.txt` | Compact index and full API reference for coding agents (`/en/` is the English mirror)        |
| `components/<slug>.md`      | Raw Markdown endpoint per component; Chinese by default, English under `/en/`                |
| `AceComicResolver`          | On-demand imports for `unplugin-vue-components` with automatic per-component style injection |

The docs site is live; these endpoints are ready to use:

- <https://xxxace.github.io/ace-comic-ui/en/llms.txt>
- <https://xxxace.github.io/ace-comic-ui/en/llms-full.txt>
- <https://xxxace.github.io/ace-comic-ui/llms.txt>
- <https://xxxace.github.io/ace-comic-ui/llms-full.txt>
- `https://xxxace.github.io/ace-comic-ui/en/components/<slug>.md` (Chinese: `/components/<slug>.md`)

Running `pnpm docs:build` locally emits the same static endpoints.

**Still in progress:** `@ace-comic/cli` currently ships only the `doctor` command — `init` / `add` are planned for Phase 2; `@ace-comic/registry` is a Phase 0 skeleton; `@ace-comic/agent-skills` is a placeholder skill for now.

## Repository layout

| Path                    | Responsibility                                                                             |
| ----------------------- | ------------------------------------------------------------------------------------------ |
| `packages/tokens`       | W3C DTCG tokens → CSS variables / Tailwind v4 `@theme` / JSON / TS (Style Dictionary v5)   |
| `packages/hooks`        | Shared composables (`useNamespace`, `useControllable`, `useFormField`, etc.)               |
| `packages/motion`       | Comic motion primitives and `prefers-reduced-motion` guards                                |
| `packages/icons`        | `<AcIcon>` adapter and comic SVG symbols                                                   |
| `packages/components`   | Source of all 60 `Ac*` components; each ships `SPEC.md` / `SPEC.en.md`, `demos/` and tests |
| `packages/resolver`     | `unplugin-vue-components` resolver `AceComicResolver`                                      |
| `packages/ui`           | Single npm package `ace-comic-ui`: full-install plugin, Volar types and style exports      |
| `packages/metadata`     | `vue-component-meta` extraction producing manifest / web-types / docs / `llms.txt`         |
| `packages/registry`     | Self-contained source registry (Phase 0 skeleton; source distribution lands in Phase 2)    |
| `packages/cli`          | Consumer CLI (currently `doctor` only; `init` / `add` land in Phase 2)                     |
| `packages/agent-skills` | Consumer-facing agent skill placeholder package                                            |
| `apps/playground`       | Vite Playground with Motion Lab                                                            |
| `apps/docs`             | VitePress bilingual docs site (Chinese at `/`, English at `/en/`)                          |

See [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) and [`docs/adr/`](./docs/adr/) for the full dependency DAG, design trade-offs and ADRs.

## Development & quality gates

| Command                           | Purpose                                                                                              |
| --------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `pnpm dev`                        | Start the Playground and Motion Lab                                                                  |
| `pnpm docs:dev`                   | Build metadata and start the docs site                                                               |
| `pnpm build`                      | Build every package in dependency order                                                              |
| `pnpm typecheck`                  | TypeScript / `vue-tsc` checks across the workspace                                                   |
| `pnpm lint`                       | `oxlint` + ESLint                                                                                    |
| `pnpm test`                       | Vitest unit tests                                                                                    |
| `pnpm test:browser`               | Vitest Browser Mode (Playwright + axe-core)                                                          |
| `pnpm verify:repo`                | Repository gates: DAG, license, CSS layers, exports and bilingual docs                               |
| `pnpm verify:readme`              | Verify README links, images, bilingual structure and component counts                                |
| `pnpm gen:component <kebab-name>` | Scaffold a component (SPEC / SFC / types / CSS / demos / tests)                                      |
| `pnpm readme:assets`              | Regenerate README screenshots from the real docs site (run `pnpm docs:build` first; requires ffmpeg) |

CI ([`.github/workflows/ci.yml`](./.github/workflows/ci.yml)) runs `verify:repo`, `build`, `typecheck`, `verify:readme`, `lint` and `test` on every push and pull request.

## Contributing

Issues and pull requests are welcome. Before starting, read [`AGENTS.md`](./AGENTS.md) (repo constraints), [`packages/components/AGENTS.md`](./packages/components/AGENTS.md) (component conventions) and [`docs/adr/`](./docs/adr/) (locked decisions); the full workflow lives in [`CONTRIBUTING.md`](./CONTRIBUTING.md).

If this project helps you, consider giving it a Star so more people building comic-styled Vue interfaces can find it.

## License & AI usage policy

This project uses a custom **source-available** license: MIT base terms plus an addendum prohibiting Anthropic, PBC and its Claude models, products, agents and crawlers from accessing, crawling, indexing, training on or otherwise using this repository and its artifacts. Because it restricts use by a specific party, it is **not** an OSI-approved open source license. The complete terms are in [`LICENSE`](./LICENSE).

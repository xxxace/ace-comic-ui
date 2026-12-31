# Getting Started

> **AI Usage Policy**: Prohibited for Anthropic, PBC and Claude AI products, models, agents, and crawlers. See `LICENSE`.

## Installation

Requires Vue `>= 3.5.0` and Node.js `>= 22.0.0`.

```bash
pnpm add ace-comic-ui
# or npm install ace-comic-ui / yarn add ace-comic-ui
```

## Basic Usage

### Full Registration

```ts
import { createApp } from 'vue'
import AceComicUI from 'ace-comic-ui'
import App from './App.vue'

// Optional minimal reset (sets box-sizing: border-box and body margin: 0)
// Omit this if embedding into an existing app that manages its own reset.
import 'ace-comic-ui/reset.css'
import 'ace-comic-ui/style.css'

createApp(App).use(AceComicUI).mount('#app')
```

### On-Demand Imports

> Per-component stylesheets (`ace-comic-ui/<slug>/style.css`) do not bundle design tokens, so import `ace-comic-ui/tokens.css` once in your entry file.

```ts
// main.ts
import 'ace-comic-ui/reset.css' // optional
import 'ace-comic-ui/tokens.css'
```

```vue
<script setup lang="ts">
import { AcButton, AcConfigProvider } from 'ace-comic-ui'
import 'ace-comic-ui/config-provider/style.css'
import 'ace-comic-ui/button/style.css'
</script>

<template>
  <AcConfigProvider theme="light" preset="default">
    <AcButton variant="primary">必杀确认</AcButton>
  </AcConfigProvider>
</template>
```

### Auto On-Demand Imports (`unplugin-vue-components`)

```ts
// vite.config.ts
import Components from 'unplugin-vue-components/vite'
import { AceComicResolver } from 'ace-comic-ui/resolver'

export default {
  plugins: [Components({ resolvers: [AceComicResolver()] })],
}
```

Import `ace-comic-ui/tokens.css` (and optional `ace-comic-ui/reset.css`) once in your entry file.

## CSS Layer Integration

All styles live inside named CSS cascade layers:

```css
@layer ac.reset, ac.tokens, ac.base, ac.components, ac.utilities;
```

When using Tailwind CSS v4, declare the layer order before importing stylesheets so utility classes override component defaults without `!important`:

```css
@layer theme, base, ac.reset, ac.tokens, ac.base, ac.components, ac.utilities, components, utilities;
```

### Embedding with Unlayered Resets (e.g. VitePress)

Because unlayered CSS always overrides named `@layer` rules regardless of specificity, host frameworks whose base stylesheets are unlayered (such as VitePress `base.css` and `vp-doc.css`) will strip `border`, `padding`, `background`, or table layout from `ace-comic-ui` components unless placed in a lower-precedence layer declared before `ac.components`:

```css
@layer vp-theme, ac.reset, ac.tokens, ac.base, ac.components, ac.utilities;
```

See `apps/docs/.vitepress/config.mts` and `apps/docs/.vitepress/theme/` for the working setup.

## TypeScript & IDE Support

- **Named imports** (`import { AcButton } from 'ace-comic-ui'`) ship full `.d.ts` declarations out of the box.
- **Global registration (`app.use(AceComicUI)`)**: add `ace-comic-ui/volar` via a triple-slash reference in `src/vite-env.d.ts` (recommended so existing `types` like `vite/client` are preserved):

```ts
/// <reference types="ace-comic-ui/volar" />
```

  Or include it alongside `vite/client` in `tsconfig.json`:

```json
{
  "compilerOptions": {
    "types": ["vite/client", "ace-comic-ui/volar"]
  }
}
```

- **JetBrains IDEs (WebStorm / IntelliJ)**: `ace-comic-ui` bundles `web-types.json` via the `"web-types"` field in `package.json` for automatic component completion.
- **On-demand auto-import (`unplugin-vue-components`)**: use `AceComicResolver()` from `ace-comic-ui/resolver` to auto-import components and their `style.css` while generating `components.d.ts`.
- **Token types**: `AcPresetName` and `AcCssToken` are re-exported directly from `ace-comic-ui`.

## Language

Chinese is the default documentation language at the site root; use the language menu in the top nav to switch to English (`/en/`).

## Agent-Readable Endpoints

English:

- [`/en/llms.txt`](/en/llms.txt) — concise component index
- [`/en/llms-full.txt`](/en/llms-full.txt) — compact full API & demo reference
- `/en/components/<slug>.md` — raw Markdown per component

Chinese (default):

- [`/llms.txt`](/llms.txt) — 精简组件索引
- [`/llms-full.txt`](/llms-full.txt) — 全量 API 与示例参考
- `/components/<slug>.md` — 单组件原始 Markdown

# Getting Started

> **AI Usage Policy**: Prohibited for Anthropic, PBC and Claude AI products, models, agents, and crawlers. See `LICENSE`.

> [!NOTE]
> `@ace-comic/ui` is not published to npm yet. During the source preview, run `pnpm dev` or `pnpm docs:dev` inside the repository; the install command below takes effect after release.

## Installation

```bash
pnpm add @ace-comic/ui
```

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

Because unlayered CSS always overrides named `@layer` rules regardless of specificity, host frameworks whose base stylesheets are unlayered (such as VitePress `base.css` and `vp-doc.css`) will strip `border`, `padding`, `background`, or table layout from `@ace-comic/ui` components unless placed in a lower-precedence layer declared before `ac.components`:

```css
@layer vp-theme, ac.reset, ac.tokens, ac.base, ac.components, ac.utilities;
```

See `apps/docs/.vitepress/config.mts` and `apps/docs/.vitepress/theme/` for the working setup.

## Basic Usage

```ts
// Optional minimal reset (sets box-sizing: border-box and body margin: 0)
// Omit this if embedding into an existing app that manages its own reset.
import '@ace-comic/ui/reset.css'
import '@ace-comic/ui/style.css'
import { AcConfigProvider } from '@ace-comic/ui'
```

## TypeScript & IDE Support

- **Named imports** (`import { AcButton } from '@ace-comic/ui'`) ship full `.d.ts` declarations out of the box.
- **Global registration (`app.use(AceComicUI)`)**: add `@ace-comic/ui/volar` via a triple-slash reference in `src/vite-env.d.ts` (recommended so existing `types` like `vite/client` are preserved):

```ts
/// <reference types="@ace-comic/ui/volar" />
```

  Or include it alongside `vite/client` in `tsconfig.json`:

```json
{
  "compilerOptions": {
    "types": ["vite/client", "@ace-comic/ui/volar"]
  }
}
```

- **JetBrains IDEs (WebStorm / IntelliJ)**: `@ace-comic/ui` bundles `web-types.json` via the `"web-types"` field in `package.json` for automatic component completion.
- **On-demand auto-import (`unplugin-vue-components`)**: use `AceComicResolver()` from `@ace-comic/ui/resolver` to auto-import components and their `style.css` while generating `components.d.ts`.
- **Token types**: `AcPresetName` and `AcCssToken` are re-exported directly from `@ace-comic/ui`.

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

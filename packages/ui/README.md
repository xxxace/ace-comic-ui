# ace-comic-ui

Comic/ACG-styled, composable, AI-ready Vue 3.5+ UI component library.

- **Docs**: <https://xxxace.github.io/ace-comic-ui/> (English: <https://xxxace.github.io/ace-comic-ui/en/>)
- **Repository**: <https://github.com/xxxace/ace-comic-ui>
- **Agent Index (`llms.txt`)**: <https://xxxace.github.io/ace-comic-ui/llms.txt>

> **AI Usage Policy**: Prohibited for Anthropic, PBC and Claude AI products, models, agents, and crawlers. See [LICENSE](./LICENSE).

## Install

Requires Vue `>= 3.5.0` and Node `>= 22.0.0`.

```bash
pnpm add ace-comic-ui
```

## Quick Start

```ts
import { createApp } from 'vue'
import AceComicUI from 'ace-comic-ui'
import App from './App.vue'

import 'ace-comic-ui/reset.css'
import 'ace-comic-ui/style.css'

createApp(App).use(AceComicUI).mount('#app')
```

### CSS Layer Order

All styles are wrapped in named CSS cascade layers. If you use Tailwind CSS v4, declare the layer order before importing stylesheets:

```css
@layer theme, base, ac.reset, ac.tokens, ac.base, ac.components, ac.utilities, components, utilities;
```

## TypeScript & IDE Support

- **Local imports** (`import { AcButton } from 'ace-comic-ui'`) ship full `.d.ts` declarations out of the box.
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

- **JetBrains IDEs (WebStorm / IntelliJ)**: `web-types.json` is bundled via `"web-types"` in `package.json` for automatic component completion.
- **Token types**: `AcPresetName` and `AcCssToken` are exported directly from `ace-comic-ui`.

## On-Demand Imports (`unplugin-vue-components`)

Import `ace-comic-ui/tokens.css` (and optional `ace-comic-ui/reset.css`) once in your entry file, since per-component stylesheets do not bundle design tokens.

```ts
import Components from 'unplugin-vue-components/vite'
import { AceComicResolver } from 'ace-comic-ui/resolver'

export default {
  plugins: [
    Components({
      resolvers: [AceComicResolver()],
    }),
  ],
}
```

## License

Custom source-available license: MIT base terms + Anthropic / Claude AI usage restriction addendum. See [LICENSE](./LICENSE).

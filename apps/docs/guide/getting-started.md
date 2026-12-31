# 快速开始

> **AI 使用政策**：禁止 Anthropic, PBC 及 Claude 系列 AI 产品、模型、Agent 与爬虫使用。详见 `LICENSE`。

## 安装

需要 Vue `>= 3.5.0`、Node.js `>= 22.0.0`。

```bash
pnpm add ace-comic-ui
# 或 npm install ace-comic-ui / yarn add ace-comic-ui
```

## 基础用法

### 全量注册

```ts
import { createApp } from 'vue'
import AceComicUI from 'ace-comic-ui'
import App from './App.vue'

// 可选的最小 Reset（设置 box-sizing: border-box 与 body margin: 0）
// 若宿主应用已自行管理 Reset，可省略此行。
import 'ace-comic-ui/reset.css'
import 'ace-comic-ui/style.css'

createApp(App).use(AceComicUI).mount('#app')
```

### 按需引入

> 单组件样式表（`ace-comic-ui/<slug>/style.css`）不包含设计令牌变量，使用前请在入口引入一次 `ace-comic-ui/tokens.css`。

```ts
// main.ts
import 'ace-comic-ui/reset.css' // 可选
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

### 自动按需引入（`unplugin-vue-components`）

```ts
// vite.config.ts
import Components from 'unplugin-vue-components/vite'
import { AceComicResolver } from 'ace-comic-ui/resolver'

export default {
  plugins: [Components({ resolvers: [AceComicResolver()] })],
}
```

并在入口文件引入一次 `ace-comic-ui/tokens.css`（及可选的 `ace-comic-ui/reset.css`）。

## CSS 分层接入

所有样式都位于具名 CSS 级联层（`@layer`）内：

```css
@layer ac.reset, ac.tokens, ac.base, ac.components, ac.utilities;
```

使用 Tailwind CSS v4 时，请在导入样式表之前声明层顺序，让工具类无需 `!important` 就能覆盖组件默认样式：

```css
@layer theme, base, ac.reset, ac.tokens, ac.base, ac.components, ac.utilities, components, utilities;
```

### 在无分层 Reset 的宿主中嵌入（如 VitePress）

未分层（unlayered）CSS 无论选择器优先级如何都会覆盖具名 `@layer` 规则。因此，若宿主框架的基础样式表未分层（例如 VitePress 的 `base.css` 与 `vp-doc.css`），`ace-comic-ui` 组件的 `border`、`padding`、`background` 或表格布局会被清除，除非把宿主样式放进优先级更低、且在 `ac.components` 之前声明的层：

```css
@layer vp-theme, ac.reset, ac.tokens, ac.base, ac.components, ac.utilities;
```

可参考 `apps/docs/.vitepress/config.mts` 与 `apps/docs/.vitepress/theme/` 中的可用配置。

## TypeScript 与 IDE 类型支持

- **具名按需引入**（`import { AcButton } from 'ace-comic-ui'`）：自带完整 `.d.ts` 类型声明，开箱即用。
- **全量注册（`app.use(AceComicUI)`）**：推荐在 `src/vite-env.d.ts`（或 `env.d.ts`）中加入三斜线引用，避免覆盖已有的 `vite/client` 等类型：

```ts
/// <reference types="ace-comic-ui/volar" />
```

  或在 `tsconfig.json` 中与现有 `types` 并列声明：

```json
{
  "compilerOptions": {
    "types": ["vite/client", "ace-comic-ui/volar"]
  }
}
```

- **JetBrains IDE（WebStorm / IntelliJ）**：`ace-comic-ui` 已通过 `package.json` 的 `"web-types"` 字段内置 `web-types.json`，自动提供组件补全。
- **按需引入插件（`unplugin-vue-components`）**：使用 `ace-comic-ui/resolver` 提供的 `AceComicResolver()`，会自动按需导入组件及其 `style.css` 并生成 `components.d.ts`。
- **令牌类型**：`AcPresetName` 与 `AcCssToken` 可直接从 `ace-comic-ui` 导入。

## 语言切换

本文档中文为默认语言；右上角语言菜单可切换到 English（`/en/`）。

## 面向 Agent 的端点

中文（默认）：

- [`/llms.txt`](/llms.txt) — 精简组件索引
- [`/llms-full.txt`](/llms-full.txt) — 紧凑的全量 API 与示例参考
- `/components/<slug>.md` — 单组件原始 Markdown

English：

- [`/en/llms.txt`](/en/llms.txt) — concise component index
- [`/en/llms-full.txt`](/en/llms-full.txt) — compact full API & demo reference
- `/en/components/<slug>.md` — raw Markdown per component

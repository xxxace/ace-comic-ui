# 快速开始

> **AI 使用政策**：禁止 Anthropic, PBC 及 Claude 系列 AI 产品、模型、Agent 与爬虫使用。详见 `LICENSE`。

> [!NOTE]
> 当前 `@ace-comic/ui` 尚未发布到 npm。源码预览期请先在仓库内运行 `pnpm dev` 或 `pnpm docs:dev`；下面的安装命令将在发布后生效。

## 安装

```bash
pnpm add @ace-comic/ui
```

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

未分层（unlayered）CSS 无论选择器优先级如何都会覆盖具名 `@layer` 规则。因此，若宿主框架的基础样式表未分层（例如 VitePress 的 `base.css` 与 `vp-doc.css`），`@ace-comic/ui` 组件的 `border`、`padding`、`background` 或表格布局会被清除，除非把宿主样式放进优先级更低、且在 `ac.components` 之前声明的层：

```css
@layer vp-theme, ac.reset, ac.tokens, ac.base, ac.components, ac.utilities;
```

可参考 `apps/docs/.vitepress/config.mts` 与 `apps/docs/.vitepress/theme/` 中的可用配置。

## 基础用法

```ts
// 可选的最小 Reset（设置 box-sizing: border-box 与 body margin: 0）
// 若宿主应用已自行管理 Reset，可省略此行。
import '@ace-comic/ui/reset.css'
import '@ace-comic/ui/style.css'
import { AcConfigProvider } from '@ace-comic/ui'
```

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

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/readme/hero-dark.webp" />
    <source media="(prefers-color-scheme: light)" srcset=".github/assets/readme/hero-light.webp" />
    <img src=".github/assets/readme/hero-light.webp" alt="ace-comic-ui 文档站首页（亮色）：标题、快速开始入口与实时交互预览面板" width="100%" />
  </picture>
</p>

<h1 align="center">ace-comic-ui</h1>

<p align="center">冷白电青漫画风 · 可组合 · AI-Ready 的 Vue 3.5+ 组件库</p>

<p align="center">简体中文 · <a href="./README.en.md">English</a></p>

<p align="center">
  <a href="https://www.npmjs.com/package/ace-comic-ui"><img src="https://img.shields.io/npm/v/ace-comic-ui?color=2563EB&logo=npm" alt="npm 版本" /></a>
  <a href="https://github.com/xxxace/ace-comic-ui/actions/workflows/ci.yml"><img src="https://github.com/xxxace/ace-comic-ui/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI 状态" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-Source--Available-0D0E14" alt="License: Source-Available" /></a>
  <a href="https://xxxace.github.io/ace-comic-ui/"><img src="https://img.shields.io/badge/Docs-online-2563EB" alt="在线文档" /></a>
  <a href="https://vuejs.org/"><img src="https://img.shields.io/badge/Vue-%E2%89%A53.5-42B883?logo=vuedotjs&logoColor=white" alt="Vue 3.5+" /></a>
  <a href="./docs/COMPONENTS.md"><img src="https://img.shields.io/badge/Components-60-2563EB" alt="60 个组件" /></a>
</p>

<p align="center">
  <a href="#快速开始">快速开始</a> ·
  <a href="https://xxxace.github.io/ace-comic-ui/">在线文档</a> ·
  <a href="https://xxxace.github.io/ace-comic-ui/llms.txt">llms.txt</a> ·
  <a href="./docs/COMPONENTS.md">组件总览</a> ·
  <a href="./docs/DESIGN.md">设计系统</a> ·
  <a href="./docs/ARCHITECTURE.md">架构</a>
</p>

<p align="center"><sub>使用限制：禁止 Anthropic / Claude 系列 AI 访问、抓取或使用，详见 <a href="./LICENSE">LICENSE</a>。</sub></p>

> [!TIP]
> **已发布 `v0.1.0`**：现在可以直接通过 `pnpm add ace-comic-ui` 安装使用，在线文档：<https://xxxace.github.io/ace-comic-ui/>。60 个组件均已实现，且各自配有 `SPEC.md` / `SPEC.en.md` 与测试；当前状态为 `beta`（`AcConfigProvider` 为 `alpha`），`0.x` 期间公开 API 仍可能小幅调整。

## 为什么是 ace-comic-ui

- **漫画是设计语言，不是换皮。** 13 个漫画原语与交互控件（`AcPanel`、`AcSpeechBubble`、`AcHalftone`、`AcSpeedLines`、`AcOnomatopoeia`、`AcImpactBurst`、`AcSticker`、`AcKnob`、`AcSlideConfirm`、`AcLikeButton`、`AcVoicePulse`、`AcCountdown`、`AcKeypad`）和墨线描边、硬偏移阴影、状态机驱动的动效一起，构成可组合的漫画控件体系，而不是只改了按钮配色。
- **开箱即用 + 自由组合的双层 API。** 上层是语义化便捷组件（如 `AcDialog`），下层是可直接拼装的无头原语（如 `AcDialogRoot` / `AcDialogTrigger` / `AcDialogContent`）。交互与无障碍底座基于 Reka UI，组件按 WCAG 2.2 AA 目标设计，浏览器测试包含 axe-core 扫描。
- **零 Tailwind 锁定的样式体系。** W3C DTCG 令牌经 Style Dictionary 编译为纯 CSS 变量 + `@layer` + BEM 命名；内置 4 套预设与明暗双主题，另提供可选的 Tailwind v4 `@theme` 入口。现有项目可以增量接入，无需迁移样式栈。
- **为人和 AI Agent 同时准备的单一数据源。** `vue-component-meta` 直接从 Vue SFC 类型生成 `component-manifest.json`、`web-types.json`、`llms.txt`、`llms-full.txt` 以及每个组件的原始 Markdown 文档；`AceComicResolver` 支持 `unplugin-vue-components` 按需引入并自动注入样式。

## 实机画面

<p align="center">
  <img src=".github/assets/readme/showcase-docs.webp" alt="VitePress 文档站组件页：AcButton 按钮，包含在线示例与自动生成的 API 参考" width="100%" />
</p>

组件文档、在线示例与 API 参考均由源码自动生成：改完 SFC 类型后重新运行 `pnpm docs:dev`，页面与原始 Markdown 会同步更新。

<p align="center">
  <img src=".github/assets/readme/showcase-playground.webp" alt="文档站首页的实时漫画游乐场：6 个可交互原语卡片，包括爆裂确认、加载转场、锯齿撕裂卡片等" width="100%" />
</p>

文档站首页内置实时交互预览与 6 个可动手玩的原语卡片；`pnpm dev` 还会启动独立的 Playground 与 Motion Lab。

## 快速开始

**环境要求**：Node.js ≥ 22、pnpm ≥ 10。

在线文档：<https://xxxace.github.io/ace-comic-ui/>（英文镜像：<https://xxxace.github.io/ace-comic-ui/en/>）。

### 接入你的项目

```bash
pnpm add ace-comic-ui
# 或 npm install ace-comic-ui / yarn add ace-comic-ui
```

全量注册（如需全局组件 TS 类型提示，在 `src/vite-env.d.ts` 中加入 `/// <reference types="ace-comic-ui/volar" />`）：

```ts
import { createApp } from 'vue'
import AceComicUI from 'ace-comic-ui'
import App from './App.vue'

import 'ace-comic-ui/reset.css'
import 'ace-comic-ui/style.css'

createApp(App).use(AceComicUI).mount('#app')
```

按需引入（单组件样式不含设计令牌，需先引入一次 `ace-comic-ui/tokens.css`；`reset.css` 可选）：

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

> 配合 `unplugin-vue-components` 自动按需引入时，使用 `ace-comic-ui/resolver` 导出的 `AceComicResolver()`，同样只需在入口文件引入一次 `ace-comic-ui/tokens.css`（详见[快速开始](https://xxxace.github.io/ace-comic-ui/guide/getting-started)）。

### 仓库内体验

```bash
git clone https://github.com/xxxace/ace-comic-ui.git
cd ace-comic-ui
pnpm install
pnpm dev        # Playground（含 Motion Lab）
pnpm docs:dev   # VitePress 文档站（中文默认，/en/ 英文镜像）
```

`pnpm docs:dev` 会先构建元数据包再启动文档站，按终端提示打开本地地址即可。

## 组件地图

| 分类              |  数量  | 组件                                                                                                                                                                                 |
| ----------------- | :----: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 基础 `core`       |   6    | `AcButton` `AcBadge` `AcTag` `AcCard` `AcDivider` `AcConfigProvider`                                                                                                                 |
| 漫画原语 `comic`  |   13   | `AcPanel` `AcSpeechBubble` `AcHalftone` `AcSpeedLines` `AcOnomatopoeia` `AcImpactBurst` `AcSticker` `AcKnob` `AcSlideConfirm` `AcLikeButton` `AcVoicePulse` `AcCountdown` `AcKeypad` |
| 表单 `form`       |   15   | `AcForm` `AcField` `AcInput` `AcTextarea` `AcCheckbox` `AcSwitch` `AcRadioGroup` `AcSelect` `AcCombobox` `AcSegmented` `AcNumberInput` `AcSlider` `AcRating` `AcPinInput` `AcUpload` |
| 浮层 `overlay`    |   7    | `AcDialog` `AcAlertDialog` `AcDrawer` `AcDropdownMenu` `AcPopover` `AcTooltip` `AcToast`                                                                                             |
| 导航 `navigation` |   6    | `AcTabs` `AcAccordion` `AcBreadcrumb` `AcPagination` `AcSteps` `AcCommand`                                                                                                           |
| 反馈 `feedback`   |   6    | `AcAlert` `AcProgress` `AcSpinner` `AcSkeleton` `AcEmpty` `AcResult`                                                                                                                 |
| 数据展示 `data`   |   5    | `AcAvatar` `AcImage` `AcLightbox` `AcList` `AcTable`                                                                                                                                 |
| 布局 `layout`     |   2    | `AcComicGrid` `AcStrip`                                                                                                                                                              |
| **合计**          | **60** | 59 `beta` · 1 `alpha`（`AcConfigProvider`）                                                                                                                                          |

分组规划、参考视频控件映射与各组件说明见 [`docs/COMPONENTS.md`](./docs/COMPONENTS.md)；每个组件的完整 API 与示例由 `pnpm docs:dev` 自动生成并展示在文档站中。

## 主题与令牌

- **4 套预设 × 2 种明暗**：`default`（冷白电青）、`crimson`（绯红冲击）、`cyber`（赛博青蓝）、`mono`（冷墨单色），配合 `light` / `dark`。通过 `AcConfigProvider` 的 `preset`、`theme` 属性设置，或在根元素写 `data-ac-preset`、`data-theme`。
- **令牌单一来源**：`packages/tokens/src` 下的 W3C DTCG JSON 经 Style Dictionary v5 编译为 CSS 变量、Tailwind v4 `@theme`、JSON 与 TS。
- **具名级联层**：组件样式全部位于 `@layer` 内，宿主声明一次层顺序即可；与 Tailwind v4 共用时不需要 `!important` 覆盖：

```css
/* 仅使用 ace-comic-ui */
@layer ac.reset, ac.tokens, ac.base, ac.components, ac.utilities;

/* 与 Tailwind v4 并存 */
@layer theme, base, ac.reset, ac.tokens, ac.base, ac.components, ac.utilities, components, utilities;
```

配色、对比度与动效规范分别见 [`docs/DESIGN.md`](./docs/DESIGN.md) 与 [`docs/MOTION-AND-STATES.md`](./docs/MOTION-AND-STATES.md)。

## 面向 AI 编程

组件 API、文档与 Agent 产物共用同一个数据源：

```text
Vue SFC 类型 ──vue-component-meta──▶ component-manifest.json / web-types.json
                                   ├─▶ 文档页（中 / 英）与每组件原始 Markdown
                                   └─▶ llms.txt / llms-full.txt（中 / 英）
```

| 产物                        | 用途                                                        |
| --------------------------- | ----------------------------------------------------------- |
| `component-manifest.json`   | 每个组件的 props / events / slots / exposed 机读清单        |
| `web-types.json`            | IDE 的 Web Types 属性补全                                   |
| `llms.txt`、`llms-full.txt` | 给编码 Agent 的精简索引与全量 API 参考（`/en/` 为英文镜像） |
| `components/<slug>.md`      | 每组件原始 Markdown 端点，中文默认、`/en/` 英文             |
| `AceComicResolver`          | `unplugin-vue-components` 按需引入并自动注入对应组件样式    |

文档站已上线，以下端点可直接使用：

- <https://xxxace.github.io/ace-comic-ui/llms.txt>
- <https://xxxace.github.io/ace-comic-ui/llms-full.txt>
- <https://xxxace.github.io/ace-comic-ui/en/llms.txt>
- `https://xxxace.github.io/ace-comic-ui/components/<slug>.md`（英文：`/en/components/<slug>.md`）

本地 `pnpm docs:build` 同样会生成这些静态端点。

**仍在建设中**：`@ace-comic/cli` 目前只有 `doctor` 命令，`init` / `add` 属于 Phase 2；`@ace-comic/registry` 为 Phase 0 骨架；`@ace-comic/agent-skills` 目前是占位 Skill。

## 仓库结构

| 路径                    | 职责                                                                               |
| ----------------------- | ---------------------------------------------------------------------------------- |
| `packages/tokens`       | W3C DTCG 令牌 → CSS 变量 / Tailwind v4 `@theme` / JSON / TS（Style Dictionary v5） |
| `packages/hooks`        | 共享组合式函数（`useNamespace`、`useControllable`、`useFormField` 等）             |
| `packages/motion`       | 漫画动效原语与 `prefers-reduced-motion` 守护                                       |
| `packages/icons`        | `<AcIcon>` 适配器与漫画 SVG 符号                                                   |
| `packages/components`   | 60 个 `Ac*` 组件源码，每个组件含 `SPEC.md` / `SPEC.en.md`、`demos/` 与测试         |
| `packages/resolver`     | `unplugin-vue-components` 解析器 `AceComicResolver`                                |
| `packages/ui`           | `ace-comic-ui` 单包发布入口：全量安装插件、Volar 类型与样式导出                    |
| `packages/metadata`     | `vue-component-meta` 元数据提取，生成 manifest / web-types / 文档 / `llms.txt`     |
| `packages/registry`     | 自包含源码 Registry（Phase 0 骨架，源码分发在 Phase 2）                            |
| `packages/cli`          | 消费端 CLI（当前仅 `doctor`，`init` / `add` 在 Phase 2）                           |
| `packages/agent-skills` | 消费端 Agent Skill 占位包                                                          |
| `apps/playground`       | Vite Playground 与 Motion Lab                                                      |
| `apps/docs`             | VitePress 双语文档站（中文默认 `/`，英文 `/en/`）                                  |

完整的 DAG、设计取舍与 ADR 见 [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) 与 [`docs/adr/`](./docs/adr/)。

## 本地开发与质量门禁

| 命令                              | 作用                                                                      |
| --------------------------------- | ------------------------------------------------------------------------- |
| `pnpm dev`                        | 启动 Playground 与 Motion Lab                                             |
| `pnpm docs:dev`                   | 构建元数据并启动文档站                                                    |
| `pnpm build`                      | 按依赖顺序构建全部包                                                      |
| `pnpm typecheck`                  | 全仓 TypeScript / `vue-tsc` 检查                                          |
| `pnpm lint`                       | `oxlint` + ESLint                                                         |
| `pnpm test`                       | Vitest 单元测试                                                           |
| `pnpm test:browser`               | Vitest Browser Mode（Playwright + axe-core）                              |
| `pnpm verify:repo`                | DAG、License、CSS 分层、导出与文档双语等仓库门禁                          |
| `pnpm verify:readme`              | README 链接、图片、双语结构与组件数一致性校验                             |
| `pnpm gen:component <kebab-name>` | 按模板生成组件（SPEC / SFC / types / CSS / demos / 测试）                 |
| `pnpm readme:assets`              | 从真实文档站重新生成 README 截图（需先 `pnpm docs:build`，并安装 ffmpeg） |

CI（[`.github/workflows/ci.yml`](./.github/workflows/ci.yml)）在每次 push / PR 时运行 `verify:repo`、`build`、`typecheck`、`verify:readme`、`lint` 与 `test`。

## 贡献

欢迎 Issue 与 PR。开始前请先阅读 [`AGENTS.md`](./AGENTS.md)（仓库约束）、[`packages/components/AGENTS.md`](./packages/components/AGENTS.md)（组件规范）与 [`docs/adr/`](./docs/adr/)（已锁定决策）；完整流程见 [`CONTRIBUTING.md`](./CONTRIBUTING.md)。

如果这个项目对你有帮助，欢迎点一个 Star，让更多需要漫画风 Vue 组件的人看到它。

## 许可证与 AI 使用政策

本项目采用自定义 **source-available（源代码可用）** 许可：MIT 基础条款 + 禁止 Anthropic, PBC 及其 Claude 系列模型、产品、Agent 或爬虫以任何方式访问、抓取、索引、训练或使用本仓库及产物。由于包含针对特定主体的使用限制，本项目**不属于** OSI 定义的开源许可证；完整条款以 [`LICENSE`](./LICENSE) 为准。

# `ace-comic-ui` Vue 3 组件库项目架构设计方案

> **文档状态**：v1.1 Reviewed（已完成 Pass 2 红队严格审查并回写 18 项架构补丁；待结合漫画视觉参考视频/图片后细化 Design Tokens 与动效曲线）  
> **创建日期**：2026-12-28  
> **命名约定与默认假设**：仓库目录为 `ace-comic-ui`，本文暂定 npm scope 为 `@ace-comic/*`、组件前缀为 `Ac`（模板 `<ac-button>` / `<AcButton>`）、CSS 静态命名空间默认 `ac`、CSS 变量前缀 `--ac-*`。以上均为可调整项；注意静态编译 CSS 类前缀不支持纯运行时任意改名（见 6.5 节微前端说明）。

---

## 1. 做什么、为什么做（定位、愿景与边界）

### 1.1 做什么（What）
`ace-comic-ui` 是一套面向 **Vue 3.5+** 的 **漫画 / 二次元（Comic / ACG）特色风格、组合式、AI 原生（AI-Native & Agent-Ready）UI 组件库**。它不只是“换了粗黑边框的按钮集合”，而是由以下三层协同构成的设计系统工程：

1. **视觉与表达层**：以漫画/二次元视觉语言（墨线描边、硬偏移阴影、网点 Halftone、分格面板、对话气泡、速度线、拟声词角标、弹性动效等）为核心资产，支持多漫画主题预设（具体色板/墨线/圆角/动效待后续视觉参考敲定）。
2. **可靠交互与组合层**：基于经验证的无头交互原语构建，对外提供**双层 API**——开箱即用的便捷组件 + 可自由组合的原子子组件，兼顾人类开发效率与 AI Agent 生成准确率。
3. **AI 双向赋能层**：开发侧具备适合 Coding Agent 阅读、规划、实现与自测的仓库结构与契约；消费侧通过 `llms.txt`、机器可读 Component Manifest、MCP Server、Consumer Skill 与 Registry CLI 向用户端及用户的 AI Agent 无阻碍暴露。

### 1.2 为什么做（Why）
| 痛点 | 传统做法的局限 | `ace-comic-ui` 的解法 |
| :--- | :--- | :--- |
| **特色风格匮乏且难落地** | Element Plus / Naive UI / AntDV 偏中性中后台，业务自行魔改漫画风容易样式失控、层次混乱 | 内置成体系的漫画设计 Token、复合视觉原语（分格/气泡/网点/速度线）与可控动效 |
| **强风格库往往交互与无障碍弱** | 很多创意 UI 库直接拿 `<div>` 手搓弹窗/下拉，缺失焦点陷阱、键盘导航、ARIA 与浮层定位 | 底层复用 Reka UI / Floating UI / VueUse，稳住交互与 WAI-ARIA 下限 |
| **AI 时代“文档给人类看、Agent 靠猜”** | AI 依赖过期训练数据，频繁幻觉出不存在的 prop、错误插槽与过时写法 | 从源码元数据单一数据源自动生成 `llms.txt`、JSON Schema、MCP Server 与 Skill |
| **开源/团队库二开阻力大** | 纯 `node_modules` 黑盒封装，想魔改某个漫画气泡尾巴或动效时被迫写 `!important` 覆盖 | 双轨分发：标准 npm 包 + 可选 Registry CLI 复制单组件源码 + `pt` / `ui` 透传机制 |

### 1.3 目标与非目标（Goals & Non-Goals）

**核心目标（Goals）**
- 视觉辨识度高且系统化（风格化但不杂乱，所有视觉属性走 Token）。
- 人机双友好（人类上手快，AI Agent 拿到 Skill / MCP / prompt 即可一次写对）。
- 零 Tailwind 强绑定（默认纯 CSS Variables + BEM + `@layer`，同时提供 Tailwind v4 `@theme` 预设）。
- 面向未来 Vue 生态（Vue 3.5+ 标准特性、兼容 SSR/Nuxt、尽量避免强 VNode 检查以利于未来平滑适配 Vapor Mode）。
- 可持续演进（严格类型、真实浏览器测试、自动化 a11y 与包合规门禁）。

**明确非目标（Non-Goals — 避免范围蔓延）**
- ❌ **不做重型中后台数据套件替代品**（初期不造复杂甘特图、透视表、富文本编辑器、低代码表单设计器；聚焦展示、互动、叙事、创作工具与轻量表单场景）。
- ❌ **首期不强行做跨框架多端运行时**（如 React / Solid / 小程序版本），聚焦把 Vue 3 体验做到极致（但在 Token 层使用 W3C DTCG 标准格式，为未来多端留好接口）。
- ❌ **不绑定单一 CSS 框架**（不要求消费端必须装 Tailwind、UnoCSS 或 Sass）。
- ❌ **不手写重造通用无头状态机**（除非是漫画独有交互，否则复用 Reka UI / Floating UI）。

### 1.4 关键默认假设（可在初始化前随时修改）
| 决策项 | 当前默认值 | 说明 |
| :--- | :--- | :--- |
| **Node / 跨平台基线** | Vue `>=3.5.0`、Node `>=22`、Windows/macOS/Linux 统一 `eol=lf` | 可直接使用 `defineModel`、`useId`、`useTemplateRef`、响应式 props 解构；所有脚本使用 Node/TS 实现，禁止仅限 bash 的命令 |
| 浏览器兼容 | Evergreen 主流现代浏览器（Baseline Widely Available） | 依赖 CSS Custom Properties、`@layer`、原生 CSS nesting、`:has()` 等 |
| 渲染环境 | 客户端 + SSR（Nuxt 3/4 友好） | 禁止模块顶层直接访问 `window`/`document` |
| 主题模式 | Light + Dark + 多漫画风 Preset（如日漫黑白/美漫波普/赛博二次元，待参考图确认） | 通过 `data-theme` / `data-ac-preset` 切换 |
| 包分发模式 | 双轨制：npm 包为主 + Registry CLI 源码复制为辅 | 兼顾零配置升级与深度定制 |
| 许可证 | **自定义 Source-Available（MIT 基础条款 + 禁止 Anthropic/Claude AI 使用附加条款）** | 见根目录 `LICENSE`；`package.json` 声明 `"license": "SEE LICENSE IN LICENSE"`（因包含特定公司与 AI 限制条款，严格意义上不属于 OSI 认证纯 MIT） |

---

## 2. 知名组件库与行业方案调研矩阵

| 参考对象 | 生态 | 值得吸收的设计 | 明确规避的问题 |
| :--- | :--- | :--- | :--- |
| **Element Plus** | Vue | `pnpm` Monorepo、`ConfigProvider`、`useNamespace` BEM 命名、`unplugin-vue-components` Resolver | 过度依赖 SCSS 变量与全量手工维护的复杂样式耦合、复杂组件手写交互成本高 |
| **Naive UI** | Vue | 极致的 TypeScript 类型体验、清晰统一的主题覆写思路 | 运行时 CSS-in-JS 带来的 SSR 样式收集复杂度与运行时开销 |
| **Arco Design / TDesign** | Vue | 严谨的设计 Token 体系与企业级组件 API 规范 | 重中后台定位、对创意特色组件与 AI 原生暴露考虑不足 |
| **Reka UI** *(原 Radix Vue)* | Vue | 最成熟的 Vue 3 无头原语（WAI-ARIA、焦点管理、键盘导航、浮层定位、`data-state`） | 直接把大量细粒度 Root/Trigger/Portal/Content 原语暴露给用户会增加心智负担与 AI 模板错误率 |
| **PrimeVue v4** | Vue | Styled / Unstyled 双模式 + 三层 Design Tokens + **PassThrough (`pt`)** 透传 API | 庞大的 API 表面积需警惕文档膨胀 |
| **Nuxt UI v3/v4** | Vue | Reka UI 底座 + `:ui` 内部插槽覆写 + 官方 **`llms.txt` & MCP Server** | 强绑定 Tailwind CSS，非 Tailwind 用户接入成本高 |
| **shadcn/ui & shadcn-vue** | 跨框架 | **Registry / CLI 源码所有权模式** + 官方 MCP Server 搜索/安装组件 | 缺乏传统 npm 包版本化平滑升级路径 |
| **Zag.js + Ark UI** | 跨框架 | 基于有限状态机（FSM）抽象组件逻辑，状态转移可预测 | 单框架项目引入完整 FSM 抽象的包体积与调试心智成本偏高 |
| **Base UI / React Aria / Chakra v3** | React | 复合组件分层、放弃昂贵易错的 `as` 多态泛型、转向 `asChild` 或类型安全 `render` prop、`data-*` 状态属性驱动样式 | 避免在 Vue 里生搬 React 的 `cloneElement` 心智，优先使用 Vue 原生插槽与 `asChild`/作用域插槽 |

---

## 3. 组件库基础组成全景

一个成熟的现代组件库远不止 `components/` 目录。以下是 `ace-comic-ui` 的完整组成模块：

```mermaid
flowchart TB
  subgraph Consumer["消费侧入口（人 & AI Agent）"]
    App["Vue 3 / Nuxt 应用"]
    Agent["AI Coding Agent (Antigravity / Codex / Cursor / 开放工具，禁止 Anthropic/Claude)"]
  end

  subgraph Distribution["分发与暴露层"]
    NPM["@ace-comic/ui (npm ESM/CJS + .d.ts + CSS)"]
    Resolver["@ace-comic/resolver (unplugin 自动按需)"]
    CLI["@ace-comic/cli (Registry 复制单组件源码)"]
    MCP["@ace-comic/mcp (Official MCP Server)"]
    LLMS["llms.txt / llms-full.txt / 组件 .md / JSON Schema"]
    Skill["@ace-comic/agent-skills (消费端 Skill/Rules)"]
  end

  subgraph Core["组件库核心层"]
    Components["@ace-comic/components (双层 API: 便捷 + 组合)"]
    Motion["@ace-comic/motion (漫画动效原语与 reduced-motion 守护)"]
    Hooks["@ace-comic/hooks (Composables: useNamespace / useTheme / useSound 等)"]
    Icons["@ace-comic/icons (漫画风格图标体系 / Icon Adapter)"]
    Tokens["@ace-comic/tokens (W3C DTCG 三层 Tokens -> CSS Vars / Tailwind v4 预设)"]
    Directives["内置指令 (谨慎使用: v-ripple / v-tilt / v-focus 等)"]
    Headless["内部交互内核 (Reka UI + Floating UI + VueUse — 默认不泄漏给用户)"]
  end

  subgraph Meta["单一数据源与工具层"]
    Metadata["vue-component-meta -> Manifest / web-types / Volar / API 文档"]
    Docs["VitePress 文档站 + 交互 Playground / Storybook"]
    Tests["Vitest (Node + Browser Playwright) + axe-core + 视觉回归"]
  end

  App --> NPM
  App --> Resolver
  App --> CLI
  Agent --> MCP
  Agent --> LLMS
  Agent --> Skill
  NPM --> Components
  CLI --> Components
  Components --> Motion
  Components --> Hooks
  Components --> Tokens
  Components --> Icons
  Components --> Directives
  Components --> Headless
  Components --> Metadata
  Metadata --> MCP
  Metadata --> LLMS
  Metadata --> Docs
  Docs --> Tests
```

### 3.1 基础组成清单（12 个不可或缺的构件）
1. **Design Tokens（设计令牌）**：颜色、墨线粗细、硬阴影偏移、圆角、字阶/漫画字重、间距、层级 z-index、网点密度、动效缓动与时长。
2. **Theme & ConfigProvider（全局上下文）**：静态命名空间契约（`ac`）、主题模式（light/dark）、漫画视觉预设（preset）、全局尺寸（size）、语言包（locale）、z-index 起点（`zIndexBase`）、动效降级开关（motion）、可插拔音效适配器 `soundAdapter`（默认 `undefined`，核心包**零音频资源**）、Teleport 挂载容器（`teleportTo`）及面向 Portal 浮层的主题属性自动透传。
3. **Headless 交互适配层**：内部封装 Reka UI / Floating UI / VueUse，隔离第三方升级风险并保证 WAI-ARIA、焦点陷阱、键盘导航、Scroll Lock、碰撞定位。通过 ESLint `no-restricted-imports` 仅允许 `_internal/` 与核准目录引用 `reka-ui`。
4. **Hooks / Composables**：`useNamespace`、`useConfig`、`useLocale`、`useTheme`、`useZIndex`、`useId`（复用 Vue 3.5）、`useControllable`（受控/非受控统一）、`useFormField`（统一 `id`/`name`/`aria-invalid`/`aria-describedby`/`disabled`/`readonly`/`required`，无痛对接 VeeValidate / Zod / Valibot）、`useReducedMotion`、`useEscapeKey`、`useSound`（仅调用可选外部 `soundAdapter`）等。
5. **UI Components（核心组件层）**：基础交互 + 表单 + 反馈 + 浮层 + 导航 + 布局 + **漫画专属创意组件**。
6. **Motion Primitives（漫画动效原语）**：统一封装弹入、定格（stepped/snappy）、震动/冲击（impact）、撕裂/翻页等动效 Token 与过渡组件，内置 `prefers-reduced-motion` 自动降级。
7. **Icons Strategy（图标体系）**：轻内核不捆绑巨型图标库；提供统一 `<AcIcon>` 容器，支持 SVG 插槽、Iconify / `unplugin-icons` 及少量漫画符号图标包（对话框尾巴、闪星、感叹号、情绪符号等）。
8. **Locale / i18n（国际化）**：轻量内置字典（默认 `zh-CN` 与 `en-US`），不强制依赖 `vue-i18n`，支持通过 `ConfigProvider` 按需覆盖文案。
9. **Types & Volar 全局类型**：严格 TypeScript 类型导出、`GlobalComponents` Volar 声明、Props/Emits/Slots/Expose/Theme 类型，以及 `web-types.json`（JetBrains IDE）。
10. **样式资产与适配预设**：基础 reset（极克制、包在 `@layer` 内）、三层 CSS Variables、每组件独立 CSS 子入口（支持按需加载）、全量合并 CSS、可选 Tailwind CSS v4 `@theme` 映射文件及 `@layer` 顺序集成指南。
11. **开发者工具与文档生态**：`playground/` 本地试验场、`apps/docs/` VitePress 文档站、组件隔离开发预览（Histoire 或 Storybook，见第 6.4 节权衡）、脚手架 `scripts/gen-component`。
12. **AI 暴露套件（AI-Native 层）**：`component-manifest.json`、JSON Schema、`llms.txt` / `llms-full.txt`、组件级 `.md`、`@ace-comic/mcp`、`@ace-comic/agent-skills`、`@ace-comic/cli`。

### 3.2 组件分层与首期规划矩阵

> 完整 **60 个组件**（含参考视频 24 项控件全映射与 9 大复用集群分组计划）见 [`docs/COMPONENTS.md`](./COMPONENTS.md)。

| 类别 | 定位 | 候选组件（示例，按 MVP → v1 → v2 演进） | 底层策略 |
| :--- | :--- | :--- | :--- |
| **Phase 1：基础核心（MVP）** | 跑通 Token、双层 API、构建、测试、AI 管道 | `AcConfigProvider`, `AcButton`, `AcIcon`, `AcTag`/`AcBadge`, `AcCard`, `AcDivider`, `AcInput`, `AcSwitch`, `AcCheckbox`, `AcRadio`, `AcDialog`, `AcTooltip`, `AcPopover`, `AcToast`（含函数式调用） | 交互类基于 Reka UI；纯展示基于语义 HTML |
| **Phase 1：漫画灵魂组件（MVP）** | 建立不可替代的品牌辨识度 | `AcPanel`（漫画分格容器/网格）, `AcSpeechBubble`（对话/思考/吼叫气泡）, `AcHalftone`（网点背景/遮罩）, `AcSpeedLines`（集中线/速度线容器）, `AcOnomatopoeia`（拟声词/SFX 贴纸标题） | 自研语义 HTML + CSS 梯度/SVG 装饰 |
| **Phase 2：表单与导航** | 支撑完整前台应用与创作工具 | `AcSelect`, `AcTabs`, `AcAccordion`, `AcDropdownMenu`, `AcDrawer`/`AcSheet`, `AcTextarea`, `AcSlider`, `AcProgress`, `AcSkeleton`, `AcAvatar`, `AcPagination`, `AcBreadcrumb`, `AcForm`/`AcField` | Reka UI + 统一 Field ARIA 关联 |
| **Phase 3：高阶创意与数据** | 拓展漫画阅读器/社区/展示场景 | `AcComicGrid`（不规则斜切分格布局）, `AcStrip`（条漫/页漫浏览框架）, `AcSticker`（可拖拽贴纸）, `AcBanner`/`AcAlert`, `AcEmpty`, `AcTable`（轻展示型）, `AcLightbox`（分镜放大预览） | 自研布局 + Floating UI / 必要时轻量手势 |

---

## 4. 核心技术栈与架构决策（ADR 摘要）

### 4.1 关键决策表

| 领域 | 选型 | 备选 | 决策理由 |
| :--- | :--- | :--- | :--- |
| **包管理 & Monorepo** | `pnpm` Workspaces + `pnpm catalog:` | Turborepo / Nx / npm | `pnpm` 严格依赖隔离防幽灵依赖，`catalog:` 统一锁定 Vue/TS/Vitest 版本；前期无需引入重型编排，包规模 >10 且构建耗时上升时再按需加 Turborepo |
| **底层无头交互内核** | **Reka UI**（内部依赖）+ `@floating-ui/vue` + `@vueuse/core` | Ark UI (Zag.js) / 全自研 | Vue 3 生态最成熟、WAI-ARIA 完备、Vue 模板习惯一致、持续跟进 Vue 新特性；对用户隐藏实现细节，只暴露语义化 `Ac*` API |
| **组件 API 范式** | **双层 API**：便捷模式（Props 直传）+ 组合模式（复合子组件） | 仅极细粒度原子原语 | 对 AI Agent 友好——简单场景 1 行搞定，复杂排版切回子组件组合，避免“为弹窗写 7 层嵌套”的摩擦 |
| **样式方案** | **W3C DTCG Tokens + Style Dictionary v5 + 纯 CSS Variables + BEM (`useNamespace`) + `@layer`**，另附**可选 Tailwind v4 `@theme` 预设** | 强绑 Tailwind / CSS-in-JS / SCSS | 零运行时 overhead、完美兼容 SSR、零 CSS 框架锁定；原生 CSS nesting + LightningCSS 避免 Sass 编译链坑 |
| **组件写法** | Vue 3.5+ **`<script setup lang="ts">`** + 纯语义模板 | TSX / Options API | Volar / `vue-component-meta` 提取效果最好、AI 训练语料最熟悉、方便未来适配 Vapor Mode |
| **构建工具链** | **多入口确定性管线**：Style Dictionary v4（Tokens）→ **`tsdown`（Rolldown）+ `unplugin-vue` + `vue-tsc`**（全量入口 + 按组件子入口 `./components/<name>`）+ 独立 LightningCSS 编译每组件 `.css` 与全量 `style.css` | `unbuild` (`mkdist`) / Vite Lib Mode | 构建极快且原生集成 `publint`/`attw`；显式多入口与独立 CSS 构建既保障单组件 JS+CSS 按需树摇，又避开 `tsdown` 强制 `unbundle` 处理 Vue SFC `<style src>` 等已知陷阱 |
| **代码规范与静态检查** | `oxlint`（极速基础检查）+ **ESLint Flat Config**（`eslint-plugin-vue` / a11y / 架构边界规则）+ Prettier | 仅 Biome（对 Vue SFC 支持仍弱于 ESLint） | 兼具速度与 Vue SFC 专属规则覆盖（Biome 尚不完全替代 `eslint-plugin-vue` 模板规则） |
| **测试体系** | **Vitest**（逻辑层 Node/happy-dom）+ **Vitest Browser Mode (Playwright)**（真实渲染、布局、焦点、硬阴影/对比度）+ `axe-core`（a11y）+ Playwright 截图视觉回归 | 仅 `jsdom` | 漫画 UI 与无头交互的焦点/定位/CSS 变量/`prefers-reduced-motion` 在 jsdom 中测不准 |
| **文档与隔离开发** | **VitePress**（主文档站 + Live `.vue` Demo + `/llms.txt` + 单组件 `.md`）+ **Playground**（组合调试与 Worst-case 压测） | Storybook / Histoire | 纯 Markdown + 原生 `.vue` `demos/` 单一源，对人类和 AI Agent 零 CSF/Story 样板负担；暂不引入 Storybook/Histoire（见 ADR-0006） |
| **版本与发布** | **Changesets** + GitHub Actions + **`publint`** + **`@arethetypeswrong/cli` (`attw`)** + **`pkg-pr-new`** + npm Provenance | 手动改版本号 | 多包联动发版可靠，PR 自动生成可试装包方便人类与 AI Agent 联调 |
| **AI 暴露与元数据** | **`vue-component-meta`** 单一数据源 + `@modelcontextprotocol/sdk` (`@ace-comic/mcp`) + `llms.txt` / `llms-full.txt` + Registry CLI | 手写文档给 LLM | 消除“代码改了文档没改导致 AI 幻觉”的根源 |

### 4.2 双层 API 设计示例（降低人与 AI 的心智负担）

```vue
<!-- 方式 1：便捷模式（90% 日常场景 & AI 默认推荐写法，零模板样板噪音） -->
<AcDialog
  v-model:open="isOpen"
  title="任务完成！"
  description="获得隐藏漫画分镜 ×1"
  variant="impact"
>
  <p>恭喜解锁特别篇彩蛋。</p>
  <template #footer>
    <AcButton variant="ghost" @click="isOpen = false">稍后再看</AcButton>
    <AcButton variant="primary" @click="readNow">立即阅读</AcButton>
  </template>
</AcDialog>

<!-- 方式 2：组合模式（复杂自定义排版时使用，共享同一套无头状态与漫画 Tokens） -->
<AcDialogRoot v-model:open="isOpen">
  <AcDialogTrigger as-child>
    <AcButton>打开</AcButton>
  </AcDialogTrigger>
  <AcDialogContent variant="burst" :pt="{ close: 'my-custom-close' }">
    <AcDialogTitle>自定义标题区</AcDialogTitle>
    <AcSpeechBubble tail="bottom-left">自定义气泡内容</AcSpeechBubble>
    <AcDialogClose />
  </AcDialogContent>
</AcDialogRoot>
```

> **设计准则**：
> - 命名导出扁平化（`AcDialog`, `AcDialogRoot`, `AcDialogTrigger`, `AcDialogContent`...），同时支持 `AcDialog.Root` 命名空间挂载吗？**建议优先扁平具名导出**（最利 Tree-shaking、Volar 自动导入与 `unplugin-vue-components` Resolver），避免命名空间对象阻碍死代码消除。
> - **不要**让用户同时记住 `Ac*` 和 `Reka*` 两套 props；由 `Ac*` 统一翻译和收口，底层依赖变更不会引发用户端破坏性升级。
> - **统一 `pt`（PassThrough）契约**：允许对内部语义槽位（如 `root`、`header`、`body`、`close`、`tail`）注入 `class` / `style` / 任意 HTML 或 ARIA 属性，而不必写 `!important` 覆盖。

### 4.3 样式与 Design Tokens 架构

#### 三层 Token 体系（W3C DTCG 格式）
```
tokens/
├── primitive/     # 原始色板、基础字号、墨线宽度 (1/2/3/4px)、硬阴影阶梯、圆角阶梯、网点尺寸
├── semantic/      # 语义别名: surface / ink / border / primary / accent / danger / focus-ring
│   ├── light.json
│   ├── dark.json
│   └── presets/   # 漫画主题预设（后续基于参考图/视频定稿）
└── component/     # 组件级变量: --ac-button-bg, --ac-button-shadow-offset, --ac-bubble-tail-size
```
通过 **Style Dictionary v5**（开启 `outputReferences: true`）同时生成：
1. `dist/tokens.css`（CSS Custom Properties，挂在 `:root`、`[data-theme="dark"]`、`[data-ac-preset="..."]`）
2. `dist/tokens.tailwind.css`（可选 Tailwind CSS v4 `@theme` 映射）
3. `dist/tokens.json`（供 Docs 色板展示、MCP `search_tokens` 工具、Design-to-Code Agent 读取）
4. `dist/tokens.d.ts`（TS 常量与类型提示）

#### CSS 层叠隔离（防止污染业务样式）
所有样式声明统一置于命名 `@layer` 内：
```css
@layer ac.reset, ac.tokens, ac.base, ac.components, ac.utilities;
```
**硬性约束**：
- **禁止**在组件库内部使用 `<style src="...">` 或 Sass/Less 语法（规避 `tsdown` + LightningCSS 管线已知兼容性陷阱）。
- **禁止**无作用域全局重置（如裸写 `button { ... }` 或 `* { box-sizing: border-box }` 暴露在 `@layer` 外）。
- **禁止**强依赖 `!important`。
- 每个组件样式文件放在 `src/<component>/<component>.css`（或单文件 `<style>` 统一抽离），通过 CSS 变量与 `data-state` / `data-variant` / BEM（`.ac-button`, `.ac-button__icon`, `.ac-button--primary`, `.is-loading`）控制状态。
- **硬阴影 60fps 性能规约**：动态交互按钮尽量不要直接给 `box-shadow` 做连续过渡动画（触发 Paint）；优先用伪元素或 `transform: translate(dx, dy)` 实现“按压贴合阴影”的合成层位移，减少掉帧。
- **层叠与裁切警示（Stacking Context）**：`transform`（如漫画微倾 `rotate(-1deg)`）、`filter`、`clip-path`、`overflow: hidden` 会建立新层叠上下文并裁切硬偏移阴影或气泡尾巴；容器类组件默认 `overflow: visible`，仅在显式需要裁切时开启，并统一使用 `--ac-z-*` 层级 Token（`base` / `sticky` / `dropdown` / `overlay` / `modal` / `popover` / `toast` / `tooltip`）。
- **Tailwind v4 / 无分层 Reset 共存规约**：在 CSS 规范中，**未分层（unlayered）CSS 永远覆盖分层（`@layer`）CSS**。接入文档必须明确：
  - 与 Tailwind v4 共存时，推荐显式声明 `@layer theme, base, ac.reset, ac.tokens, ac.base, ac.components, ac.utilities, components, utilities;`，确保用户在 `<AcButton class="p-6">` 上的 Tailwind 工具类无需 `!important` 即可覆写组件默认内边距；
  - 若业务仓存在历史全局未分层 reset（如裸写 `button { all: unset; }`），文档给出排查提示与可选的 PostCSS 去 `@layer` 打包入口（Phase 2 按需评估）。
- **移动端触控、Forced Colors 与打印降级**：
  - 悬浮位移/抬升动画统一包在 `@media (hover: hover) and (pointer: fine)` 内，避免触屏点按后 `:hover` 粘滞；交互热区遵循 WCAG 2.2 AA（最小 `24×24px`，触控优先 `44×44px`）。
  - 控件必须保留真实 `border`（不能只靠硬阴影表达轮廓），确保 `@media (forced-colors: active)`（Windows 高对比度模式）下边框可见；基础 `@media print` 去除大面积高耗墨网点/重阴影。
- **网点 / 速度线视觉规约**：纯 CSS `radial-gradient` / `repeating-conic-gradient` 生成，禁止为速度线铺上百个 DOM 节点；纹理上承载文字时必须有纯色衬底或清晰描边保证对比度；避免在滚动大区域使用 SVG `<feTurbulence>` / `<feDisplacementMap>` 或重度 `backdrop-filter`（仅作小面积可选装饰）。
- **中文字体与 CLS 保护**：核心 npm 包**严禁捆绑大型 CJK 字体文件**；提供系统字体 + 度量对齐 fallback 栈，并在文档中推荐按需子集化（如 `cn-font-split` / `fonttools`）与 `font-display: swap/optional`。

### 4.4 包依赖拓扑（DAG）与第三方依赖策略

```mermaid
flowchart BT
  Tokens["@ace-comic/tokens"]
  Hooks["@ace-comic/hooks"]
  Motion["@ace-comic/motion"]
  Icons["@ace-comic/icons"]
  Components["@ace-comic/components"]
  Resolver["@ace-comic/resolver"]
  UI["@ace-comic/ui"]
  Metadata["@ace-comic/metadata"]
  Registry["@ace-comic/registry"]
  CLI["@ace-comic/cli"]
  MCP["@ace-comic/mcp"]
  Skills["@ace-comic/agent-skills"]

  Components --> Tokens
  Components --> Hooks
  Components --> Motion
  Components --> Icons
  UI --> Components
  UI --> Resolver
  UI --> Tokens
  Metadata -.静态扫描源码.-> Components
  Metadata -.读取 JSON.-> Tokens
  Registry -.构建产物/重写导入.-> Components
  CLI --> Registry
  MCP -.仅消费编译后 JSON/MD.-> Metadata
  Skills -.仅消费速查摘要.-> Metadata
```

- **硬约束**：使用 ESLint 边界规则 / `dependency-cruiser` 严禁循环依赖与逆向依赖（例如 `components` 绝不能依赖 `ui` / `cli` / `mcp`；`@ace-comic/mcp` 运行时零 Vue DOM 依赖）。
- **`reka-ui` 依赖模式权衡**：
  - 将 `reka-ui` 声明为 `@ace-comic/components` 的 `dependencies`（锁定兼容性良好的次版本范围），用户安装 `@ace-comic/ui` 时开箱即用，无需手动补装 peerDep；
  - 针对**同时安装 Nuxt UI / shadcn-vue 的消费端**，CI 中增设“与 Nuxt UI / Reka UI 并存消费测试”，防止出现双版本焦点管理/层栈冲突；若生态大版本分化严重，再评估切换 `peerDependencies`（并记录 ADR）。
- **Registry 源码自包含改造（避免拷贝后报错）**：`packages/registry` **不是**直接把 `packages/components/src/*.vue` 原样扔给用户，而是通过构建脚本产出符合统一 Schema（`name`, `status`, `dependencies`, `registryDependencies`, `cssVars`, `files[]`）的自包含条目，自动把 `@ace-comic/hooks` / `@ace-comic/motion` / `../_internal/*` 等工作区内部路径重写为目标项目本地别名（如 `@/components/comic/...`）或 npm 依赖，并在 CI 中于**全新空白 Vite 项目**执行 `cli add` 验证编译通过！

---

## 5. Monorepo 工程结构与目录设计

```text
ace-comic-ui/
├── LICENSE                         # MIT 基础条款 + 禁止 Anthropic/Claude AI 使用附加条款
├── AGENTS.md                       # 【AI 根地图】≤100 行：命令、包导航、全局红线、ADR 入口
├── .cursor/rules/                  # 薄适配规则，引用 AGENTS.md 与包级规则
├── .agents/                        # 仓库级开发 Skills（如 create-component / review-component / release-check）
├── package.json                    # 根脚本与共享 devDependencies
├── pnpm-workspace.yaml             # Workspace 与 pnpm catalog: 统一版本锁定
├── tsconfig.base.json              # 严格 TS 基础配置
├── eslint.config.ts                # ESLint Flat Config（Vue + a11y + 边界规则）
├── .oxlintrc.json                  # oxlint 极速检查配置
├── .gitattributes                  # 强制 * text=auto eol=lf，规避 Windows CRLF 差异
├── .changeset/                     # Changesets 版本变更日志
├── .github/workflows/              # CI / 浏览器测试 / 视觉回归 / pkg-pr-new / 发布
│
├── docs/
│   ├── ARCHITECTURE.md             # 本文档
│   ├── DESIGN.md                   # 漫画视觉设计系统总纲（参考图确认后补齐具体数值）
│   ├── adr/                        # Architecture Decision Records（Agent 长期架构记忆）
│   │   ├── 0001-headless-core-reka.md
│   │   ├── 0002-css-vars-bem-layers.md
│   │   ├── 0003-dual-layer-api.md
│   │   └── 0004-dual-distribution.md
│   └── rfcs/                       # 新组件/破坏性变更规格提案
│
├── packages/
│   ├── tokens/                     # @ace-comic/tokens — DTCG JSON + Style Dictionary v4 产物
│   ├── hooks/                      # @ace-comic/hooks — 通用 Composables（useNamespace / useControllable 等）
│   ├── motion/                     # @ace-comic/motion — 漫画动效原语、曲线 Tokens 与 reduced-motion 策略
│   ├── icons/                      # @ace-comic/icons — AcIcon 适配器 + 少量漫画专属符号 SVG
│   ├── components/                 # @ace-comic/components — 所有 Ac* 组件源码与样式
│   │   ├── AGENTS.md               # 【包级局部法】组件契约、SFC 规范、禁用项、测试清单
│   │   └── src/
│   │       ├── _internal/          # 内部共享（不对外导出：Reka 适配工具、pt 合并、ARIA 助手）
│   │       ├── button/
│   │       │   ├── SPEC.md         # 组件规格书·中文默认（人 & AI 写码前对齐：API、状态、a11y、反例）
│   │       │   ├── SPEC.en.md      # 组件规格书·英文镜像
│   │       │   ├── index.ts        # 导出组件、props/emits 类型与 install 插件
│   │       │   ├── button.vue      # <script setup lang="ts"> 主实现
│   │       │   ├── button.types.ts # 独立 Props / Emits / Slots / PT / Expose 类型契约
│   │       │   ├── button.css      # 纯 CSS（BEM + @layer ac.components + CSS Vars）
│   │       │   ├── demos/          # 【单一示例源】可类型校验的 .vue 示例（VitePress/Storybook/MCP/llms 共享）
│   │       │   │   ├── basic.vue
│   │       │   │   └── composed.vue
│   │       │   ├── button.test.ts  # Vitest（逻辑 + Browser Mode 交互 & axe a11y）
│   │       │   └── button.stories.ts # （按需）Storybook / 隔离用例（直接挂载 demos/）
│   │       └── index.ts
│   ├── ui/                         # @ace-comic/ui — 聚合发布主入口（重导出 + 全量 install + Volar + CSS + Resolver 快捷出口）
│   ├── resolver/                   # @ace-comic/resolver — unplugin-vue-components / auto-import Resolver
│   ├── metadata/                   # @ace-comic/metadata — vue-component-meta 提取管道（输出 manifest/schema/web-types/llms）
│   ├── registry/                   # 源码分发清单与模板（供 @ace-comic/cli 拉取/拷贝）
│   ├── cli/                        # @ace-comic/cli — init / add / doctor / mcp-init 命令
│   ├── mcp/                        # @ace-comic/mcp — 官方 MCP Server（stdio + Streamable HTTP）
│   └── agent-skills/               # @ace-comic/agent-skills — 面向消费端用户的 Agent Skill / Rules 包
│
├── apps/
│   ├── docs/                       # VitePress 文档站（内嵌实时 Demo、自动 API 表、/llms.txt、/components/*.md）
│   └── playground/                 # 本地极速调试沙箱（实时联调 workspace:* + 主题切换 + Worst-case 压测）
│
└── scripts/
    ├── gen-component.ts            # 确定性组件脚手架（一键生成 SPEC/SFC/types/css/test/docs/exports）
    ├── check-exports.ts            # 校验导出一致性、sideEffects 与循环依赖
    ├── check-tokens.ts             # 校验组件 CSS 是否出现未授权硬编码色值/魔数阴影
    └── build-llms.ts               # 基于 @ace-comic/metadata 编译 llms.txt 与 llms-full.txt
```

---

## 6. 规范体系（Engineering & Design Standards）

### 6.1 组件 API 与命名规范
- **命名**：组件名 PascalCase 加 `Ac` 前缀（`AcSpeechBubble`），模板支持 `<AcSpeechBubble>` 与 `<ac-speech-bubble>`；Composable `useAc*` 或在独立 hooks 包中语义化命名；CSS 类名 `.ac-<block>__<element>--<modifier>`，状态类 `.is-<state>`，状态属性 `data-state="open|closed"`、`data-variant="..."`。
- **Props 设计**：
  - 布尔 prop 默认 `false`，避免双重否定（用 `disabled` 而非 `notEnabled`）。
  - 枚举值优先清晰语义联合类型（`variant?: 'primary' | 'secondary' | 'ghost' | 'impact'`），禁止魔法数字。
  - `size` 统一 `'sm' | 'md' | 'lg'`，所有表单/按钮高度节奏对齐基准网格。
  - 双向绑定统一使用 `defineModel`；需要同时支持受控/非受控的组件统一走 `useControllable`。
  - 透传规则：外层包裹组件显式声明 `defineOptions({ inheritAttrs: false })` 并精确绑定 `$attrs` 至核心交互元素（如 `<button>`/`<input>`），防止 ARIA 属性或事件错挂到外层 `<div>`。
  - 内部节点覆盖：统一暴露 `pt?: Partial<Record<SlotKey, HtmlHTMLAttributes & { class?: any; style?: any }>>`。
- **Slots & Events**：
  - 事件一律小写 kebab-case（`@change`、`@open-change`、`@update:open`）。
  - 复杂插槽使用作用域插槽暴露状态，减少外部重复维护状态。
- **Expose**：
  - 使用 `useTemplateRef()` 与 `defineExpose()` 仅暴露稳定的最小命令式 API（如 `focus()`、`blur()`、`el`），禁止泄露内部私有 ref。

### 6.2 Vue 3.5+ 与未来兼容性（Vapor Mode 友好）
- 全仓强制 `<script setup lang="ts">`。
- 使用 `defineProps<{ ... }>()` 类型声明 + 响应式 props 解构设置默认值。
- 使用 `useId()` 生成 SSR 安全的 `aria-labelledby` / `aria-describedby` / `for` 关联 ID。
- 父子协同（如 `Tabs`/`Tab`、`RadioGroup`/`Radio`）**一律走 typed `InjectionKey` + `provide/inject`**，**禁止**通过 `slots.default()` 递归遍历/检查 `vnode.type`（既脆弱又阻碍未来兼容 Vapor Mode）。
- 表单控件统一接入 `useFormField` 上下文，标准透传 `id`、`name`、`disabled`、`readonly`、`required`、`aria-invalid`、`aria-describedby`，确保与 VeeValidate / Zod / Valibot / 原生表单校验无缝集成。
- 杜绝无类型 `any`、`// @ts-ignore`、`/* eslint-disable */`（确有极特殊情况必须附带理由和 ticket）。

### 6.2.1 组件成熟度分级与废弃生命周期
每个组件在 `SPEC.md` 与 `component-manifest.json` 中必须声明 `status`：
- `alpha`：API 可能变动，面向尝鲜与实验性漫画组件。
- `beta`：核心能力就绪，收集反馈与补齐极端用例。
- `stable`：API 稳定、测试/a11y/文档/SSR 全部达标，遵循 SemVer。
- `deprecated`：保留至少 1 个 minor 周期再于 major 移除；同步标注 `@deprecated` JSDoc、开发模式警告、`llms.txt` 警示与 MCP `validate_usage` 自动替代提示。

### 6.3 无障碍（WCAG 2.2 AA）与漫画风专属红线
- **对比度**：常规文字 ≥ `4.5:1`，大号文字与关键 UI 边框/图形 ≥ `3:1`。
- **纹理上的可读性**：网点（Halftone）、斜线、速度线背景上放文字时，必须提供纯色底板或足够描边，防止字母笔划融进网点。
- **防闪烁（WCAG 2.3.1）**：集中线/波普脉冲/警示闪动严禁超过 `3 Hz`（每秒 3 次）。
- **前庭敏感保护**：所有持续飘动、剧烈震动、缩放弹入均受 `@media (prefers-reduced-motion: reduce)` 与 `ConfigProvider` `motion="reduced" | "none"` 约束。
- **键盘与焦点**：漫画粗黑边框下依然要有**清晰可辨的 `:focus-visible` 指示器**（不可简单 `outline: none` 且不补替代样式）；焦点环与墨线边框必须通过对比色或双层 `outline-offset` 区分。
- **语义化优先**：可点击控件必须使用原生 `<button>` / `<a>`，禁止用 `<div @click>`。

### 6.4 性能预算与 CSS 体积约束
- 主包全量 JS gzip 预算（Phase 1 目标）：`< 35 kB`（不含 peerDep `vue` 与可选 `reka-ui` 实际按需引入部分）；单组件按需引入增量可控。
- Tokens + Base CSS gzip `< 6 kB`，单组件 CSS `< 3 kB`。
- **动画仅合成属性原则**：优先动画 `transform`、`opacity`、`clip-path`；避免持续动画 `box-shadow`、`width`、`height`、`top`/`left`、`background-position` 与大面积 `filter: blur()/feTurbulence`。
- **Tree-shaking 保障**：`package.json` 明确声明 `"sideEffects": ["*.css", "**/*.css", "./dist/**/*.css"]`，并导出组件级子路径（`./button`、`./button/style.css` 等），禁止模块顶层执行 DOM 副作用（如自动往 `document.head` 塞 `<style>`）。
- **动效可中断性（Interruptibility）**：快速连续点击/开关浮层或按压按钮时不得跳变、重启卡顿或吞掉点击；优先使用可中断 CSS Transition / Web Animations API，禁止用不可中断计时器锁死 UI 状态。

### 6.5 SSR、Teleport 主题透传、国际化与微前端前缀
- **SSR/Nuxt 安全**：`window`、`document`、`matchMedia`、`ResizeObserver` 仅在 `onMounted` 或客户端 guard 内访问；ID 一律用 `useId()`；提供可选 Nuxt Module（Phase 2/3）支持零配置自动注册。
- **Teleport / Portal 主题断链防护**：局部包裹 `<AcConfigProvider theme="dark" preset="pop">` 时，Portal 出去的 `<AcDialog>` / `<AcTooltip>` / `<AcPopover>` 默认会脱离局部 DOM 作用域！解决方案：`ConfigProvider` 向子树提供当前 `theme`/`preset`/`dir`/`motion` 状态，所有浮层组件在 Teleport 根节点自动回挂对应 `data-*` 属性（或允许显式设置 `teleportTo` 挂载于 Provider 容器内）。
- **命令式 API（Toast / Confirm）上下文保持**：提供 `<AcToaster>` 推荐挂载在 `<AcConfigProvider>` 内以自动继承主题/i18n/z-index；针对脱离组件树（如 Pinia / Axios 拦截器）调用，支持 `createComicFeedback(appContext)` 或注册全局配置回退实例。
- **微前端 / 多实例前缀真相**：纯静态 CSS 类名 `.ac-*` **无法**仅靠运行时 JS 变量同步改名。因此默认明确使用稳定静态前缀 `ac-`；如需在微前端/多租户场景彻底隔离前缀，提供**构建期** PostCSS 前缀改写方案或 Registry 源码定制，绝不在文档中做出“运行时改 `namespace` 自动同步 CSS”的虚假承诺。
- **RTL 友好**：CSS 布局尽量使用逻辑属性（`margin-inline`、`padding-inline`、`inset-inline-start`、`border-inline-start`），减少物理 `left`/`right` 写死；涉及方向性的漫画气泡尾巴/翻页箭头支持 `[dir="rtl"]` 镜像。
- **国际化**：内置 `zh-CN` / `en-US` 最小字典，支持 `ConfigProvider` 注入自定义 `Locale` 对象与部分覆盖。

### 6.6 Git、版本、跨平台、安全与供应链
- 分支与提交：Conventional Commits（`feat(button): ...`, `fix(dialog): ...`），搭配 `commitlint` + `lefthook`（比 husky 更轻快）执行 pre-commit 增量检查。
- 跨平台脚本：仓库开发于 Windows 环境，所有 `package.json` 脚本使用跨平台 Node/TS（如 `tsx` / `node`），配置 `.gitattributes` 强制 LF 行尾，禁止依赖 bash 专有语法。
- 安全红线（XSS）：核心组件严禁对不可信外部字符串使用 `v-html`；`<AcIcon>` 优先使用组件/插槽渲染 SVG，若提供字符串模式必须明确标注调用方净化职责。
- 语义化版本（SemVer）：由 Changesets 驱动，破坏性变更必须附带 Migration Guide（人类版 + Agent 迁移规则提示）。
- 依赖治理：严控运行时依赖数量；每次新增依赖需说明理由、体积、许可证与替代方案（写进 PR 或 ADR）；开启 Dependabot / Renovate 与 npm Provenance（OIDC Trusted Publishing）。

---

## 7. 构建、测试、文档与发布工具链

### 7.1 构建管道（确定性 4 步）
1. **Tokens Build**：`@ace-comic/tokens` 运行 Style Dictionary v4，产出 CSS Vars、Tailwind v4 `@theme`、JSON 与 TS 类型。
2. **Library JS + CSS + DTS Build**：`@ace-comic/components` 与 `@ace-comic/ui` 使用 `tsdown`（Rolldown + `unplugin-vue` + `vue-tsc` DTS 模式）构建全量入口与**组件级子入口**（如 `./button` -> JS/DTS，`./button/style.css` -> LightningCSS 编译压缩的独立样式 + 全量 `style.css`）。
   - 同时由 `@ace-comic/resolver` 输出 **`unplugin-vue-components` Resolver**（自动引入组件 + 对应 `style.css`）与 **`unplugin-auto-import` Resolver**（自动引入函数式工具如 `useAcToast`）。
   - 默认优先 **ESM-first**；仅在确有旧环境需求时输出 CJS，并通过 `attw`（`node16` & `bundler` profile）验证类型解析无误。
3. **Metadata & AI Artifacts Build**：`@ace-comic/metadata` 调用 `vue-component-meta` 扫描源码并合并 `SPEC.md` 精选叙述块与 `demos/*.vue` 示例源，一次性生成 `component-manifest.json`、JSON Schema、`web-types.json`、`volar.d.ts`、`llms.txt`、`llms-full.txt` 与组件级 Markdown，同步更新 `@ace-comic/mcp` 索引。
4. **Package Compliance Gate**：CI 强制执行 `publint` + `attw --pack` + `check-exports` + `check-tokens` + `check-dag`（无循环依赖）+ gzip 体积预算门禁。
   - **原子化发布**：文档站（含 `/llms.txt`、`/components/*.md`）、远端 HTTP MCP 索引与 npm `latest` 发布**绑定同一 Release Git Tag 流水线原子更新**，杜绝文档超前于 npm 包引发 AI 幻觉。

### 7.2 测试金字塔
| 层级 | 工具 | 测试内容 |
| :--- | :--- | :--- |
| **静态与类型** | `oxlint` + ESLint + `vue-tsc --noEmit` | 语法、Vue 模板规则、禁用 `any`/`@ts-ignore`、Token 合规、Export 完整性 |
| **单元测试** | Vitest (Node / happy-dom) | Hooks、Token 计算、受控/非受控状态、Resolver 映射、CLI、MCP 工具输出 |
| **真实浏览器组件测试** | **Vitest Browser Mode (Playwright)** | 渲染、点击/键盘导航、焦点陷阱、Teleport 定位、气泡尾巴对齐、CSS 变量切换、`prefers-reduced-motion` |
| **无障碍自动化** | `axe-core`（集成于 Browser Mode） | 每个组件核心状态与主题下的 ARIA、对比度、标签关联校验 |
| **视觉回归（Phase 2）** | Playwright Screenshot / Storybook | 墨线/阴影/网点/暗黑模式/RTL/极限文本（Worst-case：超长词、空值、Emoji、中日混排） |
| **端到端消费测试** | 真实 Vite + Nuxt + (Phase 2) Registry 空白项目 + Nuxt UI 并存项目 | 对 `pnpm pack` 产物实际安装、全量/按需引入、SSR 渲染零 Hydration Warning、Resolver 生效、CLI 拷贝源码后编译通过 |

### 7.3 文档站与隔离开发
- **主文档站（VitePress）**：支持在 Markdown 中直接渲染 live Vue Demo、代码折叠与一键复制、主题/漫画预设实时切换、由 `component-manifest.json` 自动生成 API 表格，并原生输出 `/llms.txt`、`/llms-full.txt` 与每个组件的纯文本 `/components/<name>.md`。
- **文档语言（中文默认）**：使用 VitePress 原生 `locales`：根路径 `/` 为简体中文（`SPEC.md`、界面文案、API 表头均中文），英文镜像位于 `/en/`（`SPEC.en.md`、`/en/components/<name>`、`/en/llms*.txt`）；API 描述中文译文由 `packages/metadata/i18n/zh-api.json` 提供，缺译回退英文并告警；`pnpm verify:repo` 校验双语文档完备性（见 ADR-0009）。
- **隔离调试与组件验证**：直接使用 `apps/playground/`（Vite 秒开 + 多组件组合 + Worst-case 压测切换）配合 Vitest（`@vue/test-utils` + `happy-dom` → 交互/视觉阶段叠加 Browser Mode Playwright + `axe-core`）。暂不引入 Storybook 或 Histoire（见 ADR-0006），仅当团队明确需要 Chromatic 类设计 QA 审阅平台时再评估。

---

## 8. AI 时代双向赋能架构（核心亮点）

AI 不只是“用来写几行代码”，而是作为**开发侧协作者**与**消费侧主力用户**双双纳入架构一等公民。

### 8.1 开发侧：AI-Native Repository（让 Agent 高效阅读、规划、开发、验证）

1. **分级 `AGENTS.md`（Context Engineering）**
   - 根目录 `AGENTS.md` 控制在 **100 行以内（~1.5k tokens）**，只做“仓库地图”：常用命令、包职责索引、ADR 链接、全局红线（禁 `any` / 禁跳过门禁 / 禁手改生成产物）。
   - 子包（如 `packages/components/AGENTS.md`、`packages/tokens/AGENTS.md`）存放**局部法律**（距离所改文件最近的规则生效），避免跨包指令污染上下文、节省 token。
   - `.cursor/rules/` 仅作薄引用，保持 `AGENTS.md` 为唯一真相源；仓库明确不提供 `CLAUDE.md` 或任何 Anthropic/Claude 专用适配。
2. **ADR 作为持久化架构记忆**
   - 放在 `docs/adr/`，记录每次重要选型与放弃理由（例如“为什么禁用 VNode 检查”“为什么用纯 CSS `@layer` 而非 Sass”），防止不同会话的 Agent 反复把被否决方案重新引入。
3. **规格驱动开发（`SPEC.md` 先行）**
   - 每个组件先编写/审批 `src/<name>/SPEC.md`（职责、状态矩阵、便捷/组合 API、a11y 键盘表、Token 列表、非目标与反例），再生成脚手架与实现代码，避免 Agent 自由发挥导致 API 风格漂移。
4. **仓库专属 Skills（`.agents/skills/`）**
   - `create-component`：严格按脚手架与 SPEC 流程新建组件并补齐测试/文档/导出。
   - `review-component`：按架构红线审查 PR（SFC 规范、Reka 泄漏检查、Token 硬编码、a11y、合成层动画）。
   - `sync-tokens`：从设计参考/DTCG JSON 安全更新 Tokens 并检查对比度。
   - `release-check`：执行构建、`publint`、`attw`、MCP/llms 一致性校验与 Changeset 检查。
5. **确定性闭环自测（Harness 工程）**
   - 给 Agent 明确的一键验证命令（如 `pnpm verify:component <name>`），串起：类型检查 → ESLint → Token 检查 → Vitest Browser Mode + axe-core → 元数据提取校验。
   - 原则：**每次 Agent 犯错，优先修补 `AGENTS.md` / ESLint 规则 / 脚手架模板，而不是只手改那一行代码**。

### 8.2 消费侧：Agent-Ready Distribution（让用户的 AI 零幻觉使用组件）

#### 单一数据源自动化管道（Zero-Drift）
```mermaid
flowchart LR
  SFC["组件源码 (.vue / .types.ts / .css / SPEC.md / examples/)"] --> META["vue-component-meta + CSS Token 扫描"]
  META --> M1["component-manifest.json & JSON Schema"]
  META --> M2["web-types.json (JetBrains) & volar.d.ts"]
  META --> M3["llms.txt & llms-full.txt & /components/*.md"]
  META --> M4["@ace-comic/mcp 索引"]
  META --> M5["@ace-comic/agent-skills 速查表"]
  META --> M6["VitePress 自动 API 表"]
```
**铁律与权责边界**：
- **API 签名唯一真相源**：Props / Emits / Slots / Expose / Types 只能由 `vue-component-meta` 从源码提取，严禁手工双写。
- **`SPEC.md` 边界**：`SPEC.md` 仅承担实现前的设计契约，以及**机器无法推断的人类语义**（`status`、使用时机、反模式、键盘交互意图）；构建时按显式章节标记提取合并，不覆盖任何源码类型签名。
- **示例唯一真相源**：每个组件 `demos/*.vue` 同时驱动 VitePress Live Demo、Storybook、`llms.txt` 与 MCP `get_component_examples`，并被 `vue-tsc` 纳入全量类型检查——确保文档与 AI 拿到的示例代码永远可编译！
- **CI Drift 校验**：源码变更但未同步生成物则 CI 失败。

#### 8.2.1 `llms.txt` / `llms-full.txt` / 组件级 `.md`（含 Token 预算）
- `/llms.txt`（**预算 ≤ 4k tokens**）：精简结构化目录（组件库定位、安装 3 行命令、主题与 `@layer` 引入、组件一行简介 + `status` + `.md` 链接、核心反模式）。
- `/llms-full.txt`：紧凑版全量手册（Tokens 列表、API 速查、高频组合配方），适合一次性灌入长上下文或知识库。
- `/components/<name>.md`（**预算 ≤ 2k tokens/组件**）：单组件按需拉取文档（Props/Emits/Slots/Expose/PT/键盘交互/最小示例/组合示例/Do & Don't）。

#### 8.2.2 官方 MCP Server（`@ace-comic/mcp`）
基于开放工具调用协议（Phase 2 接入前需确认依赖选型：注 `@modelcontextprotocol/sdk` 为 MIT 协议但早期由 Anthropic 发起，如项目政策要求连带规避，可改用社区独立实现或纯 OpenAI Function Calling / 开放 REST + `llms.txt` 工具清单替代），支持 **stdio**（零部署接入 Antigravity / Codex / Cursor 等非 Anthropic 客户端）与可选 **Streamable HTTP**（远程托管对接文档站最新版本，配合 User-Agent/政策声明拦截 Anthropic 爬虫）。

- **Tools（模型主动调用，默认返回精简摘要，按需传 `verbose: true` 控制 Token 预算）**：
  - `list_components(category?, status?, query?)`：按分类/成熟度/意图检索组件（含“什么时候用/什么时候别用”）。
  - `get_component_api(name, fields?, verbose?)`：返回精确 Props、Emits、Slots、PT 槽位、Expose、CSS Vars、`status` 与版本信息。
  - `get_component_examples(name, mode?: 'simple' | 'composed')`：返回经 `vue-tsc` 校验过的 `demos/*.vue` 源码。
  - `search_tokens(query?, layer?)`：查询语义/组件级 CSS 变量，避免 AI 编造色值和魔数。
  - `get_recipe(pattern)`：查询典型页面/场景配方（如“漫画风登录卡片”“带气泡提示的对话流”“分镜画廊弹窗”）。
  - `validate_usage(vueCode)`：使用 **`@vue/compiler-sfc` / `@vue/compiler-dom` 官方 AST 解析器**（绝不用脆弱正则，也绝不 `eval` 执行代码！）静态校验用户/Agent 生成的 Vue 模板——检测**幻觉 prop、废弃 API、非法静态 enum 值、缺失 `aria-label`、硬编码破坏主题色值**，对动态绑定（如 `:variant="foo"`）标注 `info` 而非误报 `error`，直接返回修复建议！
  - `get_registry_install_command(names[])`：返回 npm 按需导入片段或 CLI 源码拷贝命令。
- **MCP 安全边界**：
  - **stdio 模式**：仅允许读取当前工作区 `package.json` 以识别 `@ace-comic/ui` 版本号，禁止越界读取宿主目录或写盘。
  - **Streamable HTTP 模式**：纯只读、严格 Origin/CORS 校验、请求体大小限制与限流，无任意代码执行入口。
- **Resources（应用注入只读上下文）**：
  - `ace-comic://manifest`、`ace-comic://tokens/semantic`、`ace-comic://guides/quickstart`、`ace-comic://guides/theming`、`ace-comic://guides/anti-patterns`、`ace-comic://components/{name}`。
- **Prompts（预置协作提示模板）**：
  - `scaffold-comic-page`、`migrate-version`、`theme-customize`。
- **版本锚定**：MCP 启动时默认读取当前工作区 `package.json` 中的 `@ace-comic/ui` 版本（若存在），确保提供的 API 与用户实际安装版本匹配，避免跨大版本幻觉！

#### 8.2.3 消费端 Skill / Rules 包（`@ace-comic/agent-skills`）
用户通过 `npx @ace-comic/cli init` 或 `mcp-init` 可选择把精简的 `ace-comic-ui` Skill / Rules 写入自己的项目（含：首选导入方式、双层 API 使用准则、Token 覆盖规则、漫画排版节奏、常见反例），让**即使用户没开 MCP** 也能获得极高的生成准确率。

#### 8.2.4 LLM 友好型组件 API 守则
1. **扁平具名导出 + 明确默认值**：让 AI 生成 `<AcButton variant="primary">` 就能跑通，无需查 5 个关联导入。
2. **语义自解释 Prop**：`tail="bottom-left"`、`shadow="hard"`、`density="compact"` 远胜于 `mode={3}` 或 `type="b"`。
3. **内置可操作 Dev 警告**：开发模式下遇到非法 prop、缺失可访问名称（如纯图标按钮无 `aria-label`）、未包 `ConfigProvider` 等，输出清晰且包含正确示例的中文/英文警告（方便 Agent 在终端/控制台自我修复）。
4. **反模式清单（Anti-Patterns）随包暴露**：明确列出“不要写 `<div @click>` 替代 `<AcButton>`”“不要写 `!important` 覆盖阴影，改用 `--ac-button-shadow-offset`”“不要在网点上直接放无衬底浅色字”。

---

## 9. 分阶段实施路线图

| 阶段 | 核心交付 | 验收门禁 |
| :--- | :--- | :--- |
| **Phase 0：工程骨架与 AI 护栏** | `pnpm` Monorepo、`catalog:`、ESLint/`oxlint`/`tsconfig`、`AGENTS.md` + 首批 ADRs、Style Dictionary v4 基础管线、`gen-component.ts`、`publint`/`attw`/CI 骨架 | 空骨架 `pnpm build` / `pnpm test` / `pnpm lint` 全绿 |
| **Phase 1：视觉定稿与 MVP** | 接入用户视频/图片参考 → 定稿 `docs/DESIGN.md` 与漫画 Tokens；实现 ~15 个 MVP 组件（基础核心 + 5 个漫画灵魂组件）；VitePress 文档站 + Playground + Vitest Browser Mode + axe-core | 真实浏览器测试全绿、全量/按需打包达标、通过最小 Vite + Nuxt 消费端测试 |
| **Phase 2：AI 消费端与双轨分发** | `@ace-comic/metadata` 管道、`llms.txt`/`llms-full.txt`/组件 `.md`、`web-types.json`、`@ace-comic/mcp`（含 `validate_usage`）、`@ace-comic/registry` + `@ace-comic/cli`、`@ace-comic/agent-skills`、`@ace-comic/resolver`、表单/导航组件补齐 | 用真实 Coding Agent 盲测：仅挂载 Skill/MCP 生成 3 个完整漫画风页面，一次通过率 ≥ 90% 且 `validate_usage` 零报错 |
| **Phase 3：高阶生态与打磨** | 高阶漫画布局与阅读器组件、Storybook + 视觉回归、可选 Nuxt Module、Figma/Tokens 工作流打通、多主题预设扩展、社区贡献指南 | `pkg-pr-new` + Provenance 稳定发版流水线 |

---

## 10. 视觉参考接入清单（待你提供视频/图片后补齐）

收到你的参考视频/图片后，我们将从以下维度提取参数并回填至 `docs/DESIGN.md` 与 `packages/tokens/`：
1. **调色板与风格分支**：主/辅/强调色、纸张底色（纯白 vs 泛黄漫纸 vs 网点灰）、墨色（纯黑 `#000` vs 暖墨 `#1a1625`）、暗黑模式反色逻辑。
2. **墨线与几何语言**：线宽阶梯（`1px`/`2px`/`3px`/`4px`）、圆角气质（锐利直角 vs 柔和圆润 vs 手绘微倾）、是否需要极轻度斜切/不规则感。
3. **阴影与立体感**：硬阴影偏移方向（右下 `4px 4px` / 双层彩印错位 CMYK？）、悬浮态与按压态位移手感。
4. **纹理与装饰符号**：网点密度/形状（圆点/菱形/渐变网点）、速度线/集中线场景、气泡尾巴样式（尖角/圆珠/锯齿吼叫/虚线心声）。
5. **排版与字重**：标题冲击字/拟声词字体策略（需评估中文字体体积与 fallback）、字重对比、字距与行高。
6. **动效曲线与节奏**：偏漫画分镜“干脆定格”（steps/snappy spring）还是“Q 弹果冻”（overshoot cubic-bezier），以及入场/退场时长基准。

---

## 11. 严格架构审查报告（Pass 2 红队自审与补丁追踪）

在 v1.0 草案完成后，从 **构建打包、CSS 层叠、Vue 运行时/SSR、漫画视觉/无障碍、表单与生态兼容、AI 上下文与安全、跨平台工程** 7 个维度执行了红队审查，共识别 **18 项真实遗漏/隐患**，已全部回写至正文 v1.1：

| # | 严重度 | 审查发现（遗漏 / 隐患） | 回写修复位置 |
| :--- | :--- | :--- | :--- |
| 1 | 严重 | 单纯描述 `tsdown` 打包未落清“单组件 JS+CSS 按需加载”的子入口契约 | §4.1、§6.4、§7.1 |
| 2 | 严重 | Registry 直接复制 `.vue` 会因内部 `@ace-comic/*` / `_internal/*` 路径无法独立编译 | §4.4、§7.2 |
| 3 | 严重 | MCP `validate_usage` 未规定解析引擎，若用正则会大量误报动态绑定与多行模板 | §8.2.2（改用 `@vue/compiler-sfc`/`-dom` AST） |
| 4 | 高 | CSS `@layer` 与未分层业务全局 reset 及 Tailwind v4 层级顺序冲突风险 | §4.3 |
| 5 | 高 | `Teleport` / Portal 浮层脱离局部 `<AcConfigProvider>` 会导致暗黑/漫画预设 Token 断链 | §3.1、§6.5 |
| 6 | 高 | 命令式 API（`AcToast` / `AcConfirm`）在 Pinia / 拦截器调用会丢失 Vue `inject()` 上下文 | §6.5 |
| 7 | 高 | 误暗示运行时 `namespace` 可同步改变静态编译 CSS 类前缀（微前端常见坑） | 页首说明、§3.1、§6.5 |
| 8 | 高 | 漫画展示型中文字体体积过大导致 LCP/CLS 劣化 | §4.3 |
| 9 | 中 | 缺少 `useFormField` 契约，难以无痛对接 VeeValidate / Zod / Valibot | §3.1、§6.2 |
| 10 | 中 | `SPEC.md` 与 `vue-component-meta` 权责边界模糊，示例源未收敛导致可能漂移 | §5（`demos/`）、§8.2 |
| 11 | 中 | `AGENTS.md` / `llms.txt` / MCP 响应缺少 Token 预算约束与 MCP 安全边界 | §8.1、§8.2.1、§8.2.2 |
| 12 | 中 | 缺少包依赖 DAG 防环约束与 `reka-ui` 双版本并存风险说明 | §4.4、§7.1、§7.2 |
| 13 | 中 | 漫画微倾/硬阴影在 `overflow: hidden` / `transform` 层叠上下文中易被裁切；缺 z-index Token 阶梯 | §4.3 |
| 14 | 中 | 缺少移动端 `:hover` 粘滞、`forced-colors: active` 高对比度与 `@media print` 退化策略 | §4.3 |
| 15 | 中 | 缺少组件成熟度分级（`alpha/beta/stable/deprecated`）与废弃迁移生命周期 | §6.2.1 |
| 16 | 中 | `sound` 开关未明确“核心零音频、仅外置可选适配器”，动画未要求可中断性 | §3.1、§6.4 |
| 17 | 中 | Windows 开发环境缺少 `.gitattributes`（LF）与跨平台 Node 脚本约束；缺 XSS 红线 | §1.4、§5、§6.6 |
| 18 | 低 | 修正文档未创建链接 `[AGENTS.md]` 为代码文本；补齐 `"sideEffects"` 全兼容 glob、`unplugin-auto-import` 及原子化发布规则 | §6.4、§7.1、§8.1 |

### 11.1 关键健康度与 AI 就绪度验收指标（KPI）
- **性能**：Tokens + Base CSS gzip `< 6 kB`；单组件 CSS `< 3 kB`；Phase 1 全量 JS gzip `< 35 kB`；Core UI 状态交互帧率稳定（无连续 `box-shadow` / 大面积 SVG 滤镜卡顿）。
- **质量与合规**：`publint` 0 error、`attw` 0 error、`axe-core` Critical/Serious = 0、SSR Hydration Warning = 0。
- **AI 消费效果**：用真实 Coding Agent 在无额外人工提示、仅挂载 `@ace-comic/mcp` 或 `agent-skills` 条件下盲测生成 3 个漫画风业务页面——**一次可编译通过率 ≥ 90%**、`validate_usage` **幻觉 prop 率 = 0%**。

### 11.2 仍待后续决策的开放事项（Open Questions）
1. **视觉方向与主题预设**：等待你的参考视频/图片 → 定稿 `docs/DESIGN.md` 中的色板、墨线粗细、阴影偏移、网点/速度线规范与动效节奏。
2. **许可证与协议依赖复核**：已确认开源策略为“MIT 基础条款 + 禁止 Anthropic/Claude AI 使用附加条款”（`SEE LICENSE IN LICENSE`）。Phase 2 若接入工具调用协议，需明确是否接受社区/MIT 开源的 `@modelcontextprotocol/sdk` 或改用独立实现 / 开放 JSON Tool Manifest。
3. **首期组件清单优先级**：若首个落地项目偏“漫画阅读/展示”，优先深化 `AcPanel` / `AcComicGrid` / `AcStrip` / `AcLightbox`；若偏“创作/社区工具”，优先补齐 `AcSelect` / `AcForm` / `AcTabs` / `AcDrawer`。
4. **命名定稿**：最终确认 npm scope（`@ace-comic/*`）、组件前缀（`Ac*`）与 CLI 命令名。
5. **Storybook 引入时机**：默认 Phase 2 超过 15 个组件后引入，若团队重度依赖可视化交互面板可提前到 Phase 1。

# README 重构设计提案（2026-12-31）

> 状态：**已确认并实施（2026-12-31）** — 所有者授权全权按推荐方案 B 与默认取舍落地；实现细节见 §6.6、§7、§10。文档站已通过 GitHub Pages 发布（§7.5）。
> **后续更新**：`ace-comic-ui@0.1.0` 已以单包无 scope 形式发布至 npm（详见 ADR-0010）；本文保留为 2026-12-31 历史设计快照，最新口径以 `README.md` / `README.en.md` 为准。
> 范围：仓库首页 `README.md`（含英文镜像）、README 视觉资产、README 相关的仓库元信息清单
> 不在范围：文档站内容改版、docs 部署流水线、npm 发布、许可证变更

---

## 1. 结论摘要

当前 README 停留在 Phase 0 的 45 行骨架：**内容严重过期、没有图、没有安装/用法、没有徽章、没有文档站入口**。仓库实际已经有 60 个组件、双语 VitePress 文档站、Playground/Motion Lab 与完整的 AI 元数据管道，但 README 完全没有呈现。

推荐采用 **方案 B「展示型产品页 + 文档驱动」**（对标 Magic UI / Nuxt UI / VueUse 的组合）：
真实文档站首屏截图（亮/暗双版本）做 hero → 居中标题 + 一句话定位 + 3–5 个真实徽章 + 快捷链接 → 4 条差异化 → 实机截图 → 如实的 Quick Start → 8 类 60 组件地图 → 主题/Token → AI-Ready 能力 → 仓库结构 → 开发与质量门禁 → 贡献与许可（AI 政策降为一行提示 + 底部完整说明）。

---

## 2. 现状诊断

### 2.1 仓库事实 vs README 现状

| 维度        | 仓库真实状态                                                                                                    | 当前 README                               |
| ----------- | --------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| 阶段        | 60 组件已实现（59 `beta` / 1 `alpha`），8 大分类                                                                | 写「Phase 0 — 工程骨架已就绪」            |
| 组件        | `packages/components/src` 60 个目录，manifest 60 条                                                             | 完全未提数量与分类                        |
| 文档站      | `apps/docs` VitePress，中文默认 + `/en/` 镜像，含组件页/Live Demo                                               | 写「Phase 0 接入完整 VitePress」          |
| 在线文档    | **未部署**（`xxxace.github.io/ace-comic-ui` 404，无 Pages workflow）                                            | 未提及                                    |
| npm         | **未发布**（`@ace-comic/ui` 等全部 404）                                                                        | 未提及                                    |
| 视觉资产    | `apps/docs/public/logo.svg`、hero 背景图、可直接截图的文档站                                                    | 0 张图                                    |
| 徽章 / 链接 | CI workflow 存在（`ci.yml`）                                                                                    | 0 徽章，无 docs / 组件 / playground 链接  |
| AI 能力     | metadata → manifest / web-types / llms.txt / 组件 md 为真实产物；CLI / Registry / Agent Skill 仍是 Phase 0 骨架 | 未提                                      |
| 许可证      | 自定义 source-available（MIT 基础 + 禁止 Anthropic/Claude），**非 OSI 开源**                                    | 开头用大字声明，文案写「开源/源代码可用」 |
| 仓库 About  | description 为空（GitHub 默认 meta）、无 homepage/topics                                                        | —                                         |
| 贡献入口    | 无 `CONTRIBUTING.md`                                                                                            | 无                                        |

### 2.2 五个核心问题

1. **首屏失效**：没有视觉锚点，第一屏是过期的「Phase 0」与版权声明，访客 10 秒内无法判断这是什么、能跑什么、去哪看。
2. **事实过期**：项目状态与仓库现实差了一个大版本，直接损害可信度。
3. **无法上手**：没有安装、没有最小示例、没有文档站/组件总览/Playground 入口。
4. **视觉身份缺失**：这是一套主打「漫画 / ACG 视觉」的组件库，README 却零图零演示，最该展示的优势完全没露脸。
5. **合规表述有风险**：自定义许可证被称作「开源」不严谨（OSI 开源定义不允许限制使用领域）；且长声明占据首屏黄金位置。

---

## 3. 对标调研

### 3.1 样本与做法

| 参考库                     | 首屏做法                                                                        | 值得吸收                                                                                                        | 不照搬                                   |
| -------------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| **Magic UI**（视觉组件库） | 全宽 GIF hero → 居中名称/一句话 → 徽章行                                        | 首屏直接给「看得见的效果」；`Documentation` / `AI & MCP` / `Contributing` / `Community` 极简分节；llms.txt 单列 | 无安装步骤（完全依赖文档站）             |
| **Nuxt UI**                | `<picture>` 亮/暗双 banner → 标题 → 徽章 → 说明                                 | 亮/暗双图适配 GitHub 主题；安装命令按包管理器分块；分支状态用 `[!NOTE]` 提示                                    | 体量过大，重点是模块集成                 |
| **VueUse**                 | 居中亮/暗 logo → 徽章 → `Features`（emoji 短句）→ 最小 `Usage` 代码 → `Install` | 代码样例短到 10 行以内；每个卖点一句话                                                                          | 中段信息偏长                             |
| **shadcn/ui · shadcn-vue** | 一句话 → 大 hero 图 → Documentation → License                                   | 极度克制的入口页；一句话说明定位与「Open Code」主张                                                             | 正文过薄，依赖成熟文档站                 |
| **Element Plus / Lucide**  | logo + 徽章 + 导航行 / packages 矩阵表                                          | 多包仓库用表格列「包 / 徽章 / 链接」；站点/文档/贡献者入口一目了然                                              | 赞助商区块、多语言翻译众包在前中期不需要 |
| **Motion**                 | 居中 logo+标题+副标题，徽章行，安装代码置顶                                     | 安装代码紧跟徽章，TOC 清晰                                                                                      | 营销内容密度高，不适合当前阶段           |

### 3.2 社区最佳实践共识（GitHub README 规范类资料）

- **3 秒 / 30 秒测试**：首屏必须回答「是什么、给谁用、解决什么、下一步去哪」；`ToC`、`免责声明`、架构长文都不该占首屏。
- **徽章 3–8 个、一行、可验证**：CI、版本、License、运行时；每个必须链接到真实页面，不堆装饰性徽章。
- **Hero 三选一**：UI/应用用真实截图或 GIF（暗色 + 真实数据）；库/API 用 6–10 行最小代码。图必须来自真实产品。
- **Quick Start 可复制即跑**：命令逐字可复制，并给出预期结果；未发布的命令要明确标注。
- **渐进披露**：README 只放最短路径与差异化，API、完整配置、架构细节外链 docs。
- **诚实**：状态、已知限制、许可证口径如实写；不得把自定义限制许可写成 OSI 开源。
- **双语**：首屏出现语言切换，事实与代码块严格同步，派生语言不成为事实的首次落点。
- **可维护**：图片放仓库内（`.github/assets/`），脚本可重新生成；过期比没有更糟。

---

## 4. 设计目标与约束

**目标**

- 10 秒内说清定位与差异化；30 秒内能跑起来或直达文档/组件总览。
- 用真实界面截图呈现「漫画风」这个最强卖点。
- 全部表述与仓库现状一致（含 npm / docs 未上线这一事实）。
- 双语可维护：中文为事实源，英文镜像结构一致。
- README 长度控制在 ~260–320 行（中文），细节外链。

**约束**

- 不使用任何 Anthropic / Claude 相关徽章、服务或表述；许可证限制条款必须保留且准确。
- 不新增运行时依赖；资产生成脚本只进入 devDependencies / 现有 Playwright。
- 所有图片自查可访问、放仓库内相对路径；所有相对链接在 GitHub 与本地均可用。
- 不虚构 Star 数、下载量、覆盖率、性能数字、Roadmap 承诺。

---

## 5. 方案对比

| 方案                                       | 形态                                                                                                                                                               | 优点                                                 | 代价                                                                 | 适用前提                                               |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------ |
| **A. 文档入口型**（shadcn / Element 风）   | hero 图 + 徽章 + 定位 + 安装 + 文档/组件/贡献入口，~100–130 行                                                                                                     | 维护最轻，信息密度高；任何阶段都成立                 | 展示力弱，对「视觉特色库」来说卖点露不出来                           | 无                                                     |
| **B. 展示型产品页 + 文档驱动**（**推荐**） | 亮/暗 hero 实机图 + 居中标题/定位/徽章/导航 + 差异化 + 实机截图 + Quick Start + 60 组件地图 + 主题/Token + AI-Ready + 仓库结构 + 质量门禁 + 贡献/许可，~260–320 行 | 卖点可见、结构完整、对上对下都成立；后续发版只需小改 | 需生成 3–5 张真实截图并持续维护；双语同步有成本                      | 可先用「仓库实机截图」+ 状态如实标注，不依赖 npm/Pages |
| **C. 极简 shadcn 型**                      | banner + 一句话 + 文档链接，~30 行                                                                                                                                 | 最省事                                               | 文档站未上线、npm 未发布时，点进去没有可用的东西；几乎不传递任何信息 | 必须先上线文档站与 npm                                 |

**推荐 B**：唯一能同时满足「展示漫画风视觉」与「当前未发布阶段依然诚实可用」的方案。若后续觉得截图维护成本高，可把 B 降级为 A（删掉截图与组件地图以外章节即可），不会推倒重来。

---

## 6. 方案 B 详细设计

### 6.1 文件与语言

| 文件           | 角色                                                            |
| -------------- | --------------------------------------------------------------- |
| `README.md`    | **简体中文**，事实源（与文档站中文默认、`/en/` 镜像的策略一致） |
| `README.en.md` | 英文镜像，章节结构、图片、代码块与中文版一一对应                |
| 首屏语言切换   | 标题下方一行：`简体中文 · English`，相对链接互跳                |

> 约定：以后改 README 先改 `README.md`，再同步 `README.en.md`；`pnpm verify:readme` 校验两版标题数量、图片引用、代码命令一致。

### 6.2 首屏线框

```
┌──────────────────────────────────────────────────────────┐
│  [hero 实机截图：亮色为冷白电青文档站首屏；暗色为暗黑主题]     │  ← <picture> 亮/暗切换
│                                                          │
│                    ace-comic-ui                          │  ← H1（居中）
│        冷白电青漫画风 · 可组合 · AI-Ready 的 Vue 3.5+ 组件库  │
│              简体中文 · English                           │
│   [CI] [License: Source-Available] [Vue ≥3.5] [60 组件]   │
│   文档 · 组件总览 · Playground · llms.txt · 设计系统        │
│   使用限制：禁止 Anthropic/Claude 访问与使用，详见 LICENSE   │  ← 一行小字
└──────────────────────────────────────────────────────────┘
```

- H1 用标准 `# ace-comic-ui`（锚点/GitHub 移动端标题），标题居中/徽章居中通过 `<p align="center">` 实现，不包裹 H1。
- 徽章**只在真实可验证时出现**：当前 = `CI (ci.yml)`、`License: Source-Available`、`Vue ≥ 3.5`、`60 Components`（由脚本从 manifest 校数）；`npm` 与 `Docs` 徽章在发布/部署后补上。每个徽章链接到 Actions / LICENSE / 对应文档页。
- 快捷链接当前可用：`文档` → `apps/docs`（运行方式）+ 组件总数链接到 `docs/COMPONENTS.md`；`docs 站` 与 `llms.txt` 链接在部署后切换为线上 URL。

### 6.3 正文章节与素材

| #   | 章节                      | 写什么 / 素材从哪来                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | 行数预算 |
| --- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| 1   | **为什么是 ace-comic-ui** | 4 条差异，不罗列基线功能：① 13 个漫画视觉/交互原语成体系（Panel / SpeechBubble / Halftone / SpeedLines / Onomatopoeia / ImpactBurst / Sticker / Knob / SlideConfirm / LikeButton / VoicePulse / Countdown / Keypad），不是换皮；② 双层 API + Reka UI 无头内核，WCAG 2.2 AA、键盘/焦点/SSR 入测试；③ W3C DTCG Tokens → CSS Vars + BEM + `@layer`，4 套预设 × 明暗，可选 Tailwind v4，不锁框架；④ AI-Ready：`vue-component-meta` 单源生成 manifest / web-types / llms.txt / 每组件 Markdown，配 `unplugin-vue-components` resolver；⑤ 工程门禁：Vitest + Browser Mode + axe + publint/attw + DAG/Token 合规 | ~25      |
| 2   | **实机画面**              | 2 张补充截图（见 6.6）：① 文档站「实时交互预览 / 主题预设切换」；② Playground / Motion Lab 或组件矩阵。每张带中文图注，说明它展示什么。可选 1 段 ≤3MB 的短动效（二期）                                                                                                                                                                                                                                                                                                                                                                                                                                    | ~15      |
| 3   | **快速开始**              | `[!IMPORTANT]` 状态提示（源码预览期：npm 尚未发布、在线文档已上线）；路径一「仓库内体验」（已可用）：`git clone` → `pnpm install` → `pnpm dev` / `pnpm docs:dev`；路径二「项目接入（npm 发布后）」：`pnpm add @ace-comic/ui` + `reset.css/style.css` + `<AcConfigProvider>` + `<AcButton>` 最小示例（API 已核对真实存在）                                                                                                                                                                                                                                                                                 | ~55      |
| 4   | **60 个组件地图**         | 8 行分类表（数量来自 manifest：core 6 / comic 13 / form 15 / overlay 7 / navigation 6 / feedback 6 / data 5 / layout 2），每类给 3–5 个代表组件 + 一句用途；链接 `docs/COMPONENTS.md` 与文档站 `/components`                                                                                                                                                                                                                                                                                                                                                                                              | ~25      |
| 5   | **主题与 Token**          | 4 套预设（默认电光钴蓝 / 绯红冲击 / 赛博青蓝 / 冷墨单色）+ 明暗主题；`@layer` 顺序代码块；Tailwind v4 共存一行提示；链接 `docs/DESIGN.md`                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | ~25      |
| 6   | **为 AI 编程准备**        | 已实现：manifest / web-types / llms.txt / llms-full.txt / 单组件 Markdown / `AceComicResolver`；**如实标注**：`@ace-comic/cli`（`init`/`add` 待 Phase 2）、Registry、Agent Skill 仍是骨架                                                                                                                                                                                                                                                                                                                                                                                                                 | ~25      |
| 7   | **仓库结构**              | 11 个 package 一行职责表（tokens/hooks/motion/icons/components/resolver/ui/metadata/registry/cli/agent-skills）+ `apps/*`；折叠 `<details>` 放目录树；链接 `docs/ARCHITECTURE.md` 与 `docs/adr/`                                                                                                                                                                                                                                                                                                                                                                                                          | ~30      |
| 8   | **本地开发与质量门禁**    | 命令表：`pnpm dev / docs:dev / build / typecheck / lint / test / test:browser / verify:repo / gen:component`；CI 跑什么                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | ~20      |
| 9   | **贡献**                  | 欢迎 Issue / PR；开发前读 `AGENTS.md`、`packages/components/AGENTS.md`、`docs/adr/`；需要新增 `CONTRIBUTING.md`（设计里列为配套项）                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | ~10      |
| 10  | **许可证与 AI 使用政策**  | 准确口径 + 链接 LICENSE + 简短声明（见 6.4）                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | ~12      |
| 11  | （可选）致谢 / Star       | 一句「如果对你有帮助，点个 Star」+ 贡献者图（有真实贡献者后再加）                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | ~5       |

**README 不放**：完整 API 表、60 个组件逐个清单、完整架构长文、完整许可证条款、维护者 Roadmap 承诺、Star History、赞助商（暂无）。

### 6.4 关键文案草案

**中文一句话定位**

> 冷白电青漫画风、可组合、AI-Ready 的 Vue 3.5+ 组件库：60 个组件、双层 API、纯 CSS 分层令牌，API 文档与 `llms.txt` 由源码单一数据源自动生成。

**英文一句话定位**

> A comic-styled, composable, AI-ready component library for Vue 3.5+ — 60 components, dual-layer APIs, pure CSS layered tokens, and `llms.txt` / API docs generated from a single source.

**许可证口径（准确版）**

> 本项目采用自定义 **source-available（源代码可用）** 许可：MIT 基础条款 + 禁止 Anthropic, PBC 及其 Claude 系列模型、产品、Agent 或爬虫访问、抓取、索引、训练或使用本仓库及产物。因含使用领域限制，本项目不属于 OSI 定义的开源许可证；完整条款以 [LICENSE](./LICENSE) 为准。

首屏只保留一行小字提示（「使用限制：禁止 Anthropic/Claude 访问与使用，详见 LICENSE」），完整说明放底部许可证章节。

### 6.5 徽章与链接可用性矩阵

| 元素              | 现在是否可用           | 处理                                                                                                    |
| ----------------- | ---------------------- | ------------------------------------------------------------------------------------------------------- |
| CI 徽章           | ✅ `ci.yml` 存在       | 立即上，链接 Actions                                                                                    |
| License 徽章      | ✅ 自定义许可          | 静态徽章 `License-Source--Available-0D0E14` 链接 LICENSE                                                |
| Vue ≥ 3.5         | ✅ `peerDependencies`  | 静态徽章                                                                                                |
| 组件数 60         | ✅ manifest 60 条      | 由资产/校验脚本从 manifest 校数                                                                         |
| 文档站链接        | ✅ GitHub Pages 已上线 | 首屏徽章 / 导航 / Quick Start / llms 端点均指向 `https://xxxace.github.io/ace-comic-ui/`（英文 `/en/`） |
| Docs 徽章         | ✅ 文档站已上线        | 静态徽章 `Docs-online-2563EB`，链接在线文档站                                                           |
| npm 安装/版本徽章 | ❌ 未发布              | 标「发布后」代码块；npm 徽章发布后再上                                                                  |
| `llms.txt` 链接   | ❌ 需线上站点          | 同上；当前指向 `apps/docs/public/llms.txt` 生成说明                                                     |
| Playground        | ✅ 本地可跑            | 写 `pnpm dev` 与可截图的 Playground 画面                                                                |

### 6.6 视觉资产清单与生成方式（已实施）

全部放 `.github/assets/readme/`，由 `scripts/readme-assets.ts` 从**真实文档站**截图生成，可复现，不使用 `.qa-sheets`（本地 QA 产物不入库）。

| 资产                       | 实际规格 / 体积  | 内容                                                             | 生成方式                                                                                                                                     |
| -------------------------- | ---------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `hero-light.webp`          | 1440×743 / 86 KB | 文档站首页首屏（亮色）：导航 + 标题 + 定位 + 按钮 + 实时预览面板 | `pnpm readme:assets`：先 `pnpm docs:build`，再 `vitepress preview` + Playwright，固定视口 1440、zh-CN、`reducedMotion: 'reduce'`、mood=comic |
| `hero-dark.webp`           | 1440×743 / 76 KB | 同上（暗色主题）                                                 | 同上，locale 存储预置 `vitepress-theme-appearance=dark`                                                                                      |
| `showcase-docs.webp`       | 1440×828 / 66 KB | `/components/button` 组件文档页：在线示例 + 自动生成页面框架     | 同上，视口 1440×828                                                                                                                          |
| `showcase-playground.webp` | 1440×904 / 72 KB | 文档站首页「实时漫画游乐场」6 个交互卡片                         | 同上，滚到区块上方 96px 后整屏截图（保留固定导航与区块留白）                                                                                 |

- `pnpm readme:assets` = `pnpm docs:build && tsx scripts/readme-assets.ts`（手动触发，不进 CI；依赖 ffmpeg/libwebp 将 PNG 转 WebP，PNG 中间产物写入被忽略的 `.qa-sheets/readme-assets/` 并在结束时清理）。
- 体积结果：4 张合计约 300 KB，远低于原定预算（≤1.5 MB）。
- 暗色适配：README 用 `<picture>` + 两个 `<source media="(prefers-color-scheme: …)">` + `<img>` 回退亮色。
- **实现中发现并修复的真实缺陷**：文档站以暗色外观直接加载时（系统暗色或已保存暗色），`html.dark` 已由 VitePress 内联脚本加上，但客户端水合后 `AcDocsLayout` 的 `isDark` 与预渲染属性（`AcConfigProvider` 的 `data-theme`、外观开关 `aria-checked`）不一致，首屏组件停留在亮色 token；切换一次外观后才恢复。已在 `apps/docs/.vitepress/theme/index.ts` 的 `onMounted` 中同步 `isDark` 并在初始为暗色时做一次无闪烁的响应式翻转，让 Vue 重新修补预渲染属性（`internalThemeFlip` 防止误触景别转场）。验证：暗色系统偏好、已保存暗色、亮色三种加载路径下 `shellTheme`、`switchChecked`、标题文字颜色均正确。
- 未生成（可选后续）：`og.png`（GitHub Social Preview，1280×640）与短动效 `demo.webp`；README 不依赖它们。

### 6.7 仓库外部设置（需所有者在 GitHub 网页/API 操作，本次未改动远端）

- **About → Description**：`Comic-styled, composable, AI-ready UI component library for Vue 3.5+. 60 components, CSS layered tokens, llms.txt.`
- **Website**：文档站部署到 GitHub Pages 后再填 URL；未部署前留空，不写死 404 链接。
- **Topics**：`vue`, `vue3`, `ui-components`, `component-library`, `design-system`, `comic`, `manga`, `anime`, `accessibility`, `typescript`, `llms-txt`。
- **Social Preview**：可先上传 `hero-light.webp` 导出的 PNG，或在后续生成专用 `og.png`。
- 说明：这些设置不在仓库文件内，无法随本次代码变更自动生效。

---

## 7. 维护与校验（已实施）

1. `scripts/readme-assets.ts`：生成 6.6 全部图片；根脚本 `pnpm readme:assets` = `pnpm docs:build && tsx scripts/readme-assets.ts`。脚本会等待并清理本地 preview 进程。
2. `scripts/check-readme.ts` → `pnpm verify:readme`（已接入 `.github/workflows/ci.yml`，在 `pnpm build` 之后执行；因依赖 `packages/metadata/dist/component-manifest.json`，不适合并入 build 之前的 `verify:repo`）：
   - `README.md` 与 `README.en.md` 都存在；H2 / H3 数量一致，代码块语言序列一致，图片引用顺序一致；
   - 所有相对链接、图片路径存在；`.github/assets/readme/*` 图片全部被中英文 README 引用；
   - 徽章中的组件数、分类表 8 行数量与合计均与 manifest 一致（当前 60 / 8 类）；
   - 每个代码围栏必须有语言标识且闭合；
   - 不含占位符（TODO / TBD / lorem ipsum）；
   - 中英文首屏都包含互跳的语言切换链接。
3. 发布 npm 时的 README 更新清单（待办；文档站已于 2026-12-31 上线，已改为线上 URL 并加入 `verify:readme` 校验）：
   - 在徽章行加入真实版本徽章（`https://img.shields.io/npm/v/@ace-comic/ui`），链接 npm 包页面；
   - 移除两段式提示中的「尚未发布」措辞，Quick Start 改为正式安装；将「仓库内体验」保留为贡献者入口；
   - 同步更新 `apps/docs/guide/getting-started.md` 与其英文镜像中的预览期提示。
4. 文档站首页的暗色首屏修复属于行为改动，若后续 docs 主题继续演进，重新运行 `pnpm readme:assets` 并检查 `hero-dark.webp` 是否仍为暗色 token。

### 7.5 GitHub Pages 部署（2026-12-31）

- **站点地址**：`https://xxxace.github.io/ace-comic-ui/`（中文默认），英文镜像 `/ace-comic-ui/en/`。
- **工作流**：`.github/workflows/deploy-docs.yml` — push 到 `main` 或手动 `workflow_dispatch` 触发；`pnpm install --frozen-lockfile` → `pnpm build`（生成 `@ace-comic/ui` 等 workspace 产物供文档站打包）→ `pnpm docs:build` → `actions/upload-pages-artifact@v5`（上传 `apps/docs/.vitepress/dist`）→ `actions/deploy-pages@v5`（未使用 `configure-pages` 的自动开启，因为 `enablement` 需要 PAT）；权限 `contents: read`、`pages: write`、`id-token: write`，并发组 `pages`。
- **子路径适配**：`apps/docs/.vitepress/config.mts` 中 `DOCS_BASE = '/ace-comic-ui/'` 作为 `base` 单一来源，同时用于 `head` 的 favicon / 首屏背景 preload 与导航 `llms.txt` 链接（这三处不会被 VitePress 自动加 base）；`scripts/readme-assets.ts` 的预览地址同步包含该 base。
- **静态 Agent 端点**：`packages/metadata/scripts/build.ts` 生成的 `llms.txt` / `llms-full.txt` 改用相对链接 `components/<slug>.md`（中文与 `/en/` 各相对自己的目录解析），避免写死站点根路径；已用脚本验证 120 条组件链接在 `/ace-comic-ui/` 子路径下全部可达。
- **本地验证**：`vitepress preview` 在 `/ace-comic-ui/` 子路径下，首页 CTA（浏览组件 / 快速开始）、中英文页面、`/llms.txt`、`/llms-full.txt`、`/en/llms.txt`、`/components/<slug>.md`、`robots.txt` 与静态资源全部 200，无控制台错误。
- **需所有者在 GitHub 一次性开启**：仓库 `Settings → Pages → Build and deployment → Source` 选择 **GitHub Actions**（`actions/configure-pages` 的自动开启需要 PAT，`GITHUB_TOKEN` 不行）。未开启时 `build` job 仍会成功、`deploy` job 报 Pages 未启用；开启后重跑 `Deploy Docs` 工作流即可上线，之后每次 push 到 `main` 自动部署。
- **附带一致性**：`README.md` / `README.en.md` 增加 `Docs` 徽章、在线文档 / llms.txt 导航链接与真实端点 URL；`scripts/check-readme.ts` 已校验两版 README 必须包含线上文档 URL。

---

## 8. 明确不做

- 不改动许可证、不新增许可条款、不改包名 / scope。
- 不发布 npm、不引入 Chromatic / Star History / 赞助商区块。（文档站 GitHub Pages 部署为后续追加需求，见 §7.5，不在原定范围内。）
- 不在 README 放完整 API 或逐个组件清单（交给 docs 站与 `docs/COMPONENTS.md`）。
- 不新增第三门语言，不做多语言社区翻译流程。
- 不改 `docs/COMPONENTS.md` 等已有文档内容（唯一例外：在文档站快速开始页 `apps/docs/guide/getting-started.md` 及英文镜像补充了与 README 一致的「npm 尚未发布」提示，保持口径一致）。

---

## 9. 默认取舍（已按此执行）

1. 中文为 `README.md` 事实源，英文为 `README.en.md` 镜像（与文档站策略一致）。
2. Hero 用**真实文档站首屏截图（亮/暗）**，不另造纯品牌插画横幅。
3. 首屏放一行 AI 使用限制提示，完整声明移到文末许可证章节。
4. 未发布就如实写「源码预览期」；npm 安装与线上文档链接以「发布后」标注，不放假链接。
5. 许可证统一称「source-available（源代码可用）」，不再写「开源」。
6. 组件地图按 manifest 的 8 个 category 分组（而不是 9 大开发集群）。
7. 图片放 `.github/assets/readme/`，由 Playwright 脚本生成。
8. 组件数（60）与徽章以脚本校验，避免改代码忘改 README。

---

## 10. 决策结果（2026-12-31）

所有者授权按推荐方案与默认取舍全权决定，4 项均按默认执行：

1. **发布状态口径**：采用「源码预览期 + 发布后接入」两段式，并在仓库下补充了配套提示。
2. **双语**：`README.md`（中，事实源）+ `README.en.md`（英，镜像），首屏互跳。
3. **AI 政策与许可证措辞**：首屏保留一行使用限制提示，完整说明移到文末；统一称 `source-available（源代码可用）`，明确不属于 OSI 开源许可证。
4. **视觉资产范围**：hero 亮/暗 + 2 张实机截图，全部 WebP；不做短动效，`og.png` 列为可选后续。

实施中额外完成：新增 `CONTRIBUTING.md`（README 引用）、文档站暗色首屏修复、`verify:readme` 与 CI 校验、`readme:assets` 一键生成脚本。

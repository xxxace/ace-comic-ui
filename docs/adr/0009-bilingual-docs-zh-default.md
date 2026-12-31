# ADR-0009: 文档以简体中文为默认语言，英文镜像并行（VitePress 原生 locales）

- **状态**：已采纳（2026-12-31）
- **背景**：文档站此前实际只有英文内容：`SPEC.md`、示例标题、API 表头与界面文案全为英文；VitePress 虽声明 `lang: 'zh-CN'`，正文与默认主题文案却仍是英文。中文用户打开文档需要自行翻译，与仓库中文优先的设计文档、README 不一致。
- **决策**：
  1. **使用 VitePress 原生 `locales` 多语言**：根路径 `/` 为简体中文默认语言（`locales.root`，`lang: 'zh-CN'`），英文镜像挂在 `/en/`（`locales.en`，`lang: 'en-US'`，`link: '/en/'`）；中文源文件位于 `apps/docs/{guide,components}`，英文源文件位于 `apps/docs/en/{guide,components}`；语言切换使用默认主题内置菜单，不引入第三方 i18n 框架、不做运行时文案切换。界面文案、404、搜索占位、Markdown 容器与代码复制按钮标签均按 locale 配置，并补充 `markdown` 容器标签的中文覆盖。
  2. **默认语言即单一真相源**：每个组件的 `SPEC.md` 为中文（默认/权威），`SPEC.en.md` 为英文镜像；`packages/metadata` 构建时同时产出中文页（`/components/<slug>`、`/components/<slug>.md`、`/llms.txt`、`/llms-full.txt`）与英文镜像（`/en/...` 同构路径），生成页不手改。
  3. **API 描述翻译字典**：源码 JSDoc 仍以英文为规范键，`packages/metadata/i18n/zh-api.json` 维护「英文原文 → 中文译文」映射；中文页查表渲染，缺译回退英文并输出构建告警；`pnpm verify:repo` 校验每个组件同时具备中文 `SPEC.md` 与 `SPEC.en.md`，并校验中文 API 字典覆盖 `component-manifest.json` 中全部描述。
  4. **生成物不入库**：`apps/docs/components/`、`apps/docs/en/components/`、`apps/docs/public/components/`、`apps/docs/public/en/` 与 `llms*.txt` 是构建产物，统一由 `.gitignore` 忽略；仅 `apps/docs/en/index.md` 与 `apps/docs/en/guide/*.md` 作为英文源文件入库。
  5. **双语首页共用同一组件**：中文 `/` 与英文 `/en/` 均渲染 `<AcHome />`；`AcHome` 按 `useData().lang` 取内置中英文案与本地化链接（导航、示例、页脚、SFX 文案），保证两种语言首页的样式、布局与交互完全一致，不再为英文另做一套首页布局。
  6. **组件中文显示名**：组件标识符保持英文（`AcButton`、`a-button` 同为业界惯例），不改任何导出名；中文文档在 H1、侧边栏与 `llms.txt` 中附带专业中文名（`AcButton 按钮`），映射表位于 `packages/metadata/i18n/zh-components.json`，英文页只显示 `AcButton`。`verify:repo` 校验 60 个组件都有中文显示名。
- **后果**：中文用户默认访问全中文文档，路径与既有 `/components/<slug>` 不变；英文保持完整镜像不降级；代价是新组件需同步维护 `SPEC.en.md` 与翻译字典条目（由 `verify:repo` 与构建告警兜底）。

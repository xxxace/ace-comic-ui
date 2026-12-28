# ADR-0006: 文档与验证收敛为 VitePress + `vue-component-meta` + Playground + Vitest（暂不引入 Storybook / Histoire）

- **状态**：已采纳（2026-12-28）
- **背景**：组件库同时面向人类开发者与 AI Coding Agent。Storybook 与 Histoire 需要额外维护一套专有格式（`*.stories.ts` / `*.story.vue`）和并行构建配置；对强风格、重组合的漫画 UI 库而言，早期引入易造成双份示例源漂移并放大维护与 AI token 成本。
- **决策**：
  1. **主文档与 AI 语料**：采用 **VitePress**（`apps/docs`），直接挂载 `packages/components/src/<name>/demos/*.vue` 作为唯一示例源，零额外专有格式。
  2. **API 文档单一数据源**：立即接入 **`vue-component-meta`**（`packages/metadata`），在构建期自动生成 `component-manifest.json`、`web-types.json`、`llms.txt`、`llms-full.txt`、单组件原始 Markdown（`/components/<name>.md`）与 VitePress 文档页 API 表，以及 `packages/ui/volar.d.ts`。
  3. **开发沙箱**：保留轻量极速的 `apps/playground`（Vite HMR 秒开，支持多组件组合与 Worst-case 极限文本压测）。
  4. **自动化测试**：组件渲染/交互/基础 ARIA 先用 **Vitest + `@vue/test-utils` + `happy-dom`**；复杂浮层/焦点/对比度/动效阶段按需叠加 **Vitest Browser Mode (Playwright) + `axe-core`**。
  5. **暂不引入 Storybook / Histoire**：仅在未来出现独立设计 QA 团队明确需要 Chromatic 类云端视觉审阅工作流时再行评估。
- **后果**：所有示例均是纯 `.vue` SFC（被 `vue-tsc`、VitePress、Playground、`llms.txt` 直接复用），零重复模板、对 AI Agent 阅读与修改成本最低；构建更轻更快。

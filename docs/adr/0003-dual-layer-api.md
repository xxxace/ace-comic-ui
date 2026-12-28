# ADR-0003: 组件采用双层 API（便捷封装 + 扁平组合导出）

- **状态**：已采纳（2026-12-28）
- **背景**：纯细粒度原子组件嵌套过深，人类与 AI Agent 写简单弹窗成本高；纯黑盒巨型组件又难以做漫画风自由排版。
- **决策**：交互组件同时提供高阶便捷组件（如 `<AcDialog title="...">`）与扁平具名导出的组合子组件（`AcDialogRoot` / `AcDialogTrigger` / `AcDialogContent` ...），并通过 `pt` 属性透传内部语义槽位。
- **后果**：扁平导出最利于 Tree-shaking、Volar 自动导入与 `unplugin-vue-components` Resolver；`useFormField` 与 `provide`/`inject` 协同替代任何 VNode 检查（Vapor Mode 友好）。

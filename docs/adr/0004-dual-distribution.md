# ADR-0004: 分发采用 npm 多入口包 + Registry 自包含源码双轨制

- **状态**：已采纳（2026-12-28）
- **背景**：用户既希望零配置升级 npm 包，也常需要对漫画特色组件（气泡尾巴、网点、分格）深度魔改源码。
- **决策**：主路径发布 ESM-first 的 `ace-comic-ui`（含单组件 CSS 子入口与 Resolver；详见 ADR-0010）；辅路径通过 `@ace-comic/registry` 与 `@ace-comic/cli` 分发经过导入重写与依赖声明的自包含源码。
- **后果**：Registry 条目禁止直接裸拷内部 `@ace-comic/*` 工作区导入；CI 需在空白 Vite 项目实测 `cli add`。

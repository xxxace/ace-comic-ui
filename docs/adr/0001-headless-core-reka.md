# ADR-0001: 底层无头交互内核采用 Reka UI（内部依赖）

- **状态**：已采纳（2026-12-28）
- **背景**：漫画特色 UI 组件库的核心差异化在于视觉语言、动效与创意原语，而非重写 WAI-ARIA、焦点陷阱、键盘导航与浮层定位。
- **决策**：使用 `reka-ui`、`@floating-ui/vue` 与 `@vueuse/core` 作为内部交互内核，并通过 ESLint `no-restricted-imports` 将 `reka-ui` 收口至 `packages/components/src/_internal/` 与核准封装文件，对外仅暴露语义化 `Ac*` API。
- **后果**：降低无障碍与复杂浮层维护成本，避免用户与 AI Agent 同时面对 `Ac*` 与 `Reka*` 两套 API；CI 需测试与 Nuxt UI / shadcn-vue 并存时的依赖兼容性。

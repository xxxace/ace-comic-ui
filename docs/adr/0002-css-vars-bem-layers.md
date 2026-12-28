# ADR-0002: 样式方案采用 W3C DTCG Tokens + 纯 CSS Variables + BEM + `@layer`

- **状态**：已采纳（2026-12-28）
- **背景**：需要零 Tailwind 强绑定、零运行时 CSS-in-JS 开销、SSR 友好，且避开 `tsdown` + LightningCSS 处理 Sass / `<style src>` 的已知陷阱。
- **决策**：采用 Style Dictionary v4 编译 W3C DTCG 三层 Tokens（primitive → semantic → component），组件样式使用原生现代 CSS（嵌套 + CSS Custom Properties + BEM）并包在 `@layer ac.reset, ac.tokens, ac.base, ac.components, ac.utilities;` 内，另行导出可选 Tailwind v4 `@theme` 映射文件。
- **后果**：禁止组件内使用 Sass/Less、`!important` 与 `<style src>`；文档必须提供与 Tailwind v4 / 历史未分层 reset 共存的 `@layer` 顺序说明；静态 `ac-` 前缀不支持纯运行时改名。

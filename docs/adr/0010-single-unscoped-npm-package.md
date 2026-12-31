# ADR-0010: npm 发布收敛为单个无 scope 包 `ace-comic-ui`

- **状态**：已采纳（2026-12-31）
- **背景**：仓库内部按职责拆分为多个 `@ace-comic/*` 工作区包，但对外发布 `@ace-comic/ui` 时要求在 npm 额外创建 `ace-comic` 组织并维护 7 个公开包的版本联动；而主流 Vue 组件库（如 `element-plus`、`naive-ui`、`reka-ui`、`vuetify`）均采用单一无 scope 包名直接安装，且 `ace-comic-ui` 与 GitHub 仓库名一致、在 npm 上可用。
- **决策**：仅公开发布 **`ace-comic-ui`**（`packages/ui`）这 1 个无 scope npm 包，并将 `tokens`、`hooks`、`motion`、`icons`、`resolver`、`components` 统一标记为 `private: true`。`packages/ui` 通过 `tsdown`（`alwaysBundle: [/^@ace-comic\//]`）把内部 JS 与 `.d.ts` 全量内联打包进 `dist/`，外部运行时依赖（`reka-ui`、`@floating-ui/vue`、`@vueuse/core`）声明于 `ace-comic-ui` 的 `dependencies`，`vue` 保持 `peerDependencies`。`volar.d.ts` 改为引用 `./dist/index.js`，`AceComicResolver` 改为指向 `ace-comic-ui` 与 `ace-comic-ui/<slug>/style.css`。
- **后果**：消费者只需 `pnpm add ace-comic-ui`，无需任何 scope 或组织配置；发版门禁 `verify:publish` 强制校验产物 tarball 内零 `@ace-comic/*` 残留导入或依赖。仓库内部 DAG 与分包开发体验保持不变。

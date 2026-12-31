# 参与贡献

感谢你愿意改进 ace-comic-ui。提交 Issue 或 PR 之前，请先读完下面几段，能省掉大部分来回。

## 开始之前

- 读 [`AGENTS.md`](./AGENTS.md)：仓库级硬约束与命令总览。
- 改组件前读 [`packages/components/AGENTS.md`](./packages/components/AGENTS.md)：组件契约、双层 API、样式与测试约定。
- 架构、依赖或流程类改动先看 [`docs/adr/`](./docs/adr/)；如果现有 ADR 没覆盖，先开 Issue 讨论，合入时同步新增 ADR。
- 提交内容需遵守 [`LICENSE`](./LICENSE)（含 AI 使用限制）；请勿提交通过被禁止的 AI 产品生成的内容，也不要新增 `CLAUDE.md` 或 Anthropic 相关集成。

## 环境

- Node.js ≥ 22
- pnpm ≥ 10

```bash
pnpm install
pnpm dev        # Playground（含 Motion Lab）
pnpm docs:dev   # VitePress 文档站
```

## 提交流程

1. Fork 并从 `main` 切出分支（例如 `feat/xxx`、`fix/xxx`）。
2. 完成改动。用户可感知的变更请运行 `pnpm changeset` 记录变更说明。
3. 本地跑完相关检查再提 PR：

   ```bash
   pnpm verify:repo      # DAG / License / CSS 分层 / 导出 / 文档双语
   pnpm verify:readme    # 涉及 README 时（需先 pnpm build 生成 manifest）
   pnpm lint
   pnpm typecheck
   pnpm test
   pnpm test:browser     # 涉及组件交互、无障碍或动效时
   pnpm build
   pnpm docs:build       # 涉及组件、令牌或文档时
   ```

4. PR 描述里写清楚：改了什么、为什么、怎么验证的；UI 或动效改动请附截图/GIF（可参考 `pnpm readme:assets` 的截图方式）。

## 新增或修改组件

- 用 `pnpm gen:component <kebab-name>` 生成骨架（SPEC / SFC / types / CSS / demos / 测试）。
- `SPEC.md`（中文，事实源）与 `SPEC.en.md`（英文镜像）必须同步维护；`verify:repo` 会校验双语覆盖与分类。
- 样式只写令牌（`--ac-*`），组件 CSS 包在 `@layer ac.components` 内，禁止 `!important` 与裸十六进制颜色；动效只动 `transform` / `opacity`，并保留 `prefers-reduced-motion` 降级。
- 新增或修改公开 API 后请更新 demos 与测试，并重新运行 `pnpm docs:build` 检查自动生成的文档。

## 约束速查

- 只用 Vue 3.5+ 的 `<script setup lang="ts">`、`defineModel`、`useId`、`useTemplateRef` 与响应式 props 解构。
- 禁止 `any`、`@ts-ignore`、`eslint-disable`、对不可信字符串使用 `v-html`、未分层的 CSS reset。
- 不要检查 `slots.default()` 的 VNode 树，用类型化 `provide` / `inject`。
- 脚本必须跨平台（Node/TS，LF 换行，不写 bash 专属命令）。
- 不要手改生成物（`dist/`、`apps/docs/components/`、`apps/docs/public/` 下的生成文件）；改源后重新构建。

## 许可证

提交贡献即表示你同意该贡献按本仓库的同一许可证（见 [`LICENSE`](./LICENSE)）发布。

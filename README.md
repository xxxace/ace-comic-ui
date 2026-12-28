# ace-comic-ui

面向 **Vue 3.5+** 的 **漫画 / 二次元（Comic / ACG）特色风格、组合式、AI-Ready UI 组件库**。

> **AI 使用政策声明**：本项目采用自定义开源/源代码可用许可证（MIT 基础条款 + 禁止 Anthropic/Claude AI 使用附加条款），详见 [LICENSE](./LICENSE)。严禁 Anthropic, PBC 及其旗下 Claude 系列模型、产品、Agent 或爬虫以任何方式访问、抓取、索引、训练或使用本仓库及产物。

## 当前阶段

**Phase 0 — 工程骨架已就绪**（待接入漫画视觉参考视频/图片后定稿 `docs/DESIGN.md` 与首批 Tokens，并进入 Phase 1 MVP 组件开发）。

核心设计详见 [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)。

## 目录概览

- `packages/tokens` (`@ace-comic/tokens`) — W3C DTCG 三层 Design Tokens（Style Dictionary v4 构建）
- `packages/hooks` (`@ace-comic/hooks`) — 通用 Vue 3.5+ Composables
- `packages/motion` (`@ace-comic/motion`) — 漫画动效原语与 `prefers-reduced-motion` 守护
- `packages/icons` (`@ace-comic/icons`) — 轻量化图标容器与漫画符号扩展位
- `packages/components` (`@ace-comic/components`) — `Ac*` 双层 API 组件源码（含 `SPEC.md`、`demos/`、单测）
- `packages/resolver` (`@ace-comic/resolver`) — `unplugin-vue-components` 与 `unplugin-auto-import` Resolver
- `packages/ui` (`@ace-comic/ui`) — 聚合发布入口、全量安装插件、Volar 类型与 CSS 入口
- `packages/metadata` (`@ace-comic/metadata`) — 组件元数据提取、`llms.txt` / JSON Schema 骨架
- `packages/registry` (`@ace-comic/registry`) — Registry 自包含源码分发清单骨架
- `packages/cli` (`@ace-comic/cli`) — 消费端 CLI 骨架
- `packages/agent-skills` (`@ace-comic/agent-skills`) — 消费端 Agent Skill / Rules 分发包骨架
- `apps/playground` — 本地 Vite 调试沙箱
- `apps/docs` — 文档与 `llms.txt` / `robots.txt` 站点骨架（Phase 1 接入完整 VitePress）
- `scripts/` — 跨平台 Node/TS 脚手架与架构校验门禁

## 常用命令

```bash
pnpm install            # 安装依赖
pnpm build              # 构建 Tokens 与全部包
pnpm typecheck          # 全仓类型检查
pnpm lint               # oxlint + ESLint 检查
pnpm test               # Vitest 测试
pnpm verify:repo        # DAG / Tokens / Exports 合规门禁
pnpm gen:component      # 生成新组件骨架 (SPEC / SFC / types / css / demos / test)
pnpm dev                # 启动 playground 沙箱
```

## 许可证

`SEE LICENSE IN LICENSE` — MIT 基础条款 + 禁止 Anthropic/Claude AI 使用附加条款。

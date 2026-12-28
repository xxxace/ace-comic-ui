# ADR-0005: 许可证采用 MIT 基础条款 + 禁止 Anthropic/Claude AI 使用附加条款

- **状态**：已采纳（2026-12-28）
- **背景**：项目公开发布源代码，但所有者明确禁止 Anthropic, PBC 及其旗下 Claude 系列 AI 产品、模型、Agent 与爬虫访问或使用本仓库及产物。
- **决策**：根目录 `LICENSE` 包含 MIT 基础条款与 AI 使用限制附加条款；各包 `package.json` 声明 `"license": "SEE LICENSE IN LICENSE"`（不误标为纯 OSI MIT）；仓库不提供 `CLAUDE.md` 或 Anthropic/Claude 专用适配，并在 `apps/docs/public/robots.txt` 与 `llms.txt` 声明拦截规则。
- **后果**：该许可证属于自定义 Source-Available 协议而非严格 OSI 认证纯 MIT；Phase 2 若接入工具调用协议，需在引入 `@modelcontextprotocol/sdk` 前由所有者复核（该包虽为 MIT 协议，但早期由 Anthropic 发起）。

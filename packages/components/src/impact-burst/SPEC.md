# AcImpactBurst

- **Status**: beta
- **Category**: comic

## 何时使用
- 包裹按钮、图标、卡片或交互控件，在点击/触发时呈现一次性的真实漫画爆炸冲击（多色调星爆射线 + 漫画烟尘团 + 飞散墨片 + 可选拟声词标签）。

## 何时不要使用
- 绝不持续自动循环（WCAG 2.3.1：`< 3Hz`）。
- 不要自动填入捏造的拟声词文本——仅当产品明确需要文字时，才显式传入 `sfx` prop 或 `#sfx` 插槽。

## 键盘与无障碍
- 可通过冒泡的 click/pointer 事件或命令式 `trigger()` 暴露方法触发。
- 爆炸特效层严格设置 `aria-hidden="true"` 与 `pointer-events: none`，因此绝不会阻挡点击或引起布局抖动。
- 遵循 `prefers-reduced-motion: reduce` 与 `AcConfigProvider` 的 `motion="reduced" | "none"`（干净地抑制爆炸动画）。
- 快速连续点击会平滑重启爆发（可中断）。

## 设计令牌
- `--ac-burst-primary`, `--ac-burst-secondary`, `--ac-burst-ink`, `--ac-burst-surface`

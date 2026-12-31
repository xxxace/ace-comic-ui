# AcSpeedLines

- **Status**: beta
- **Category**: comic

## 何时使用
- 用于突出主角的戏剧化漫画聚焦射线、爆发式反馈横幅或横向动作线。

## 何时不要使用
- 切勿循环播放快速频闪动画（WCAG 2.3.1：`< 3Hz`）。请使用一次性 `trigger` 或柔和的静态射线。

## 键盘与无障碍
- 装饰层渲染 `aria-hidden="true"` 与 `pointer-events: none`。
- 遵循 `prefers-reduced-motion: reduce` 与 `@media print`。

## 设计令牌
- `--ac-speedlines-color`、`--ac-speedlines-accent`、`--ac-speedlines-opacity`

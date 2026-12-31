# AcCard

- **Status**: beta
- **Category**: core

## 何时使用
- 带 header/body/footer 插槽的结构化漫画卡片（例如 `收件箱·2`、`夏日相册 248 FILES` 可移除卡片）。
- 默认表面为干净的纯白／深色——仅当需要整体漫画边缘阴影时，才启用 `screentone="corner"`。

## 何时不要使用
- 自由形态的裸漫画边框面板——请使用 `AcPanel`。

## 键盘与无障碍
- 默认使用语义化 `<article>`（可通过 `as` 自定义）。
- 除非显式设置 `interactive`，否则保持静态（悬停上浮效果限定在 `@media (hover: hover)` 内）。

## 设计令牌
- `--ac-card-bg`, `--ac-card-border-color`, `--ac-card-radius`, `--ac-card-shadow-color`, `--ac-card-shadow-offset`

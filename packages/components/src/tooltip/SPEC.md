# AcTooltip

- **Status**: beta
- **Category**: overlay

## 何时使用
- 锚定在交互触发器上的简短悬停/聚焦提示气泡。

## 何时不要使用
- 富交互内容或表单——请使用 `AcPopover` 或 `AcDialog`。

## 键盘与无障碍
- 底层由 Reka UI 的 `Tooltip` 实现，封装在 `_internal/reka.ts` 内（悬停/聚焦时打开，按 `Escape` 关闭）。
- 将 `AcConfigProvider` 的 theme/preset/motion/dir 传递到 Teleported 内容。

# AcHalftone

- **Status**: beta
- **Category**: comic

## 何时使用
- 在组件表面的右下角、右上角、底部弧形或边缘紧贴地应用整体赛璐璐风格漫画网点阴影（不是整页壁纸背景）。

## 何时不要使用
- 不要放在没有纯色对比底衬的小号正文后面——始终让网点收拢到边缘或装饰区域。

## 键盘与无障碍
- 纯装饰（网点层设置 `aria-hidden="true"` 与 `pointer-events: none`）。
- 在 `@media forced-colors: active` 与 `@media print` 下自动隐藏。

## 设计令牌
- `--ac-halftone-color`, `--ac-halftone-size`, `--ac-halftone-dot`

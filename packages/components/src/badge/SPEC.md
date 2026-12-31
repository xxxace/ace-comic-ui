# AcBadge

- **Status**: beta
- **Category**: core

## 何时使用
- 锚定在图标或按钮上的紧凑漫画风计数徽章与通知圆点（例如参考视频中铃铛上的计数 `3` / `7`）。

## 何时不要使用
- 独立可点击的标签片或筛选标签——请使用 `AcTag`。

## 键盘与无障碍
- 渲染语义化的徽章标签；装饰性圆点模式会干净地隐藏空文本。
- 值变化时触发一次轻微的弹出回弹（对 `prefers-reduced-motion` 安全）。

## 设计令牌
- `--ac-badge-bg`, `--ac-badge-color`, `--ac-badge-border-color`

# AcPanel

- **Status**: beta
- **Category**: comic

## 何时使用
- 为漫画对话流、收件箱卡片、状态板或漫画分镜构图提供边框，可选角落半调网点与硬偏移阴影。

## 何时不要使用
- 需要裁剪滚动内容的轮播或媒体裁切——`AcPanel` 默认 `overflow: visible`，以确保硬阴影、倾斜以及嵌套的 `AcSpeechBubble` 尾巴不会被裁剪。
- 交互式可点击操作——请将交互元素包裹在内部，不要给纯面板绑定点击处理函数。

## 键盘与无障碍
- 纯结构容器（`div` / `section` / `article` / `aside` / `main`）。
- 半调网点纹理位于装饰性的 `::after` 伪元素上（`pointer-events: none`），从主要内容向外逐渐淡出，以确保文字对比度符合 WCAG AA/AAA 的安全要求。

## 设计令牌
- `--ac-panel-bg`, `--ac-panel-border-color`, `--ac-panel-border-width`, `--ac-panel-radius`, `--ac-panel-shadow-offset`, `--ac-panel-shadow-color`, `--ac-panel-padding`

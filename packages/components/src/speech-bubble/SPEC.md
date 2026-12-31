# AcSpeechBubble

- **Status**: beta
- **Category**: comic

## 何时使用
- 漫画对话消息、聊天气泡（`今天把特效拉满?`）、角色内心想法（`thought`）、呼喊提示（`shout`）、低语备注（`whisper`）或矩形旁白说明（`narration`）。

## 何时不要使用
- 悬停或点击触发的交互式弹出层/工具提示——请使用 `AcTooltip` / `AcPopover`（Cluster C3）。
- 带页眉/页脚的完整卡片布局——请使用 `AcPanel` 或 `AcCard`。

## 键盘与无障碍
- 纯语义容器（通过 `as` 渲染为 `div` / `blockquote`）。
- 说话者标签以干净的纯文本渲染在气泡主体上方；装饰性尾巴使用 `aria-hidden="true"`。
- 使用逻辑方向的尾巴位置（`bottom-start`、`bottom-end`、`top-start`、`top-end`、`start`、`end`），在 `dir="rtl"` 下会自动镜像。

## 设计令牌
- `--ac-bubble-bg`、`--ac-bubble-color`、`--ac-bubble-border-color`、`--ac-bubble-border-width`、`--ac-bubble-shadow-color`、`--ac-bubble-shadow-offset`、`--ac-bubble-radius`、`--ac-bubble-tail-size`

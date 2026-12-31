# AcOnomatopoeia

- **Status**: beta
- **Category**: comic

## 何时使用
- 显式的漫画拟声词/冲击强调文字（`咚!!`, `满格!!`, `轰!!`, `咔嚓!!`），通过 `text` prop 或默认插槽传入。

## 何时不要使用
- 未提供拟声词时，绝不要自行编造或自动填充任意音效文字——除非应用显式传入，否则保持为空。
- 较长的可读段落——请使用普通标题或 `AcSpeechBubble`。

## 键盘与无障碍
- 默认为装饰性（当 `decorative` 为 `true` 时设置 `aria-hidden="true"`）；当音效传达有意义的状态时设置 `:decorative="false"`。
- 通过 `--ac-*` 令牌使用分层描边与实心偏移底衬（不使用原始十六进制色值，不使用黄色）。
- `pop` 入场为一次性动画，并遵循 `prefers-reduced-motion`。

## 设计令牌
- `--ac-sfx-color`, `--ac-sfx-stroke`, `--ac-sfx-accent`, `--ac-sfx-size`, `--ac-sfx-tilt`

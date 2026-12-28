# AcSpeechBubble

- **Status**: beta
- **Category**: comic

## When to Use
- Comic dialogue messages, chat bubbles (`今天把特效拉满?`), character thoughts (`thought`), shouting callouts (`shout`), whispered remarks (`whisper`), or rectangular narration captions (`narration`).

## When NOT to Use
- Interactive popovers/tooltips triggered on hover or click — use `AcTooltip` / `AcPopover` (Cluster C3).
- Full card layouts with headers/footers — use `AcPanel` or `AcCard`.

## Keyboard & Accessibility
- Pure semantic container (`div` / `blockquote` via `as`).
- Speaker label renders as clean text above the bubble body; decorative tails use `aria-hidden="true"`.
- Uses logical tail positions (`bottom-start`, `bottom-end`, `top-start`, `top-end`, `start`, `end`) that mirror automatically under `dir="rtl"`.

## Design Tokens
- `--ac-bubble-bg`, `--ac-bubble-color`, `--ac-bubble-border-color`, `--ac-bubble-border-width`, `--ac-bubble-shadow-color`, `--ac-bubble-shadow-offset`, `--ac-bubble-radius`, `--ac-bubble-tail-size`

# AcOnomatopoeia

- **Status**: beta
- **Category**: comic

## When to Use
- Explicit comic SFX / impact callout text (`咚!!`, `满格!!`, `轰!!`, `咔嚓!!`) passed via `text` prop or default slot.

## When NOT to Use
- Never invent or auto-fill arbitrary SFX text when none is supplied — leave empty unless explicitly provided by the app.
- Long readable paragraphs — use normal headings or `AcSpeechBubble`.

## Keyboard & Accessibility
- Decorative by default (`aria-hidden="true"` when `decorative` is `true`); set `:decorative="false"` when SFX conveys meaningful status.
- Uses layered outline strokes and solid offset backing via `--ac-*` tokens (zero raw hex, zero yellow).
- `pop` entrance is one-shot and respects `prefers-reduced-motion`.

## Design Tokens
- `--ac-sfx-color`, `--ac-sfx-stroke`, `--ac-sfx-accent`, `--ac-sfx-size`, `--ac-sfx-tilt`

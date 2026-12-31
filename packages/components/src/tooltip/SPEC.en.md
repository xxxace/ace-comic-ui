# AcTooltip

- **Status**: beta
- **Category**: overlay

## When to Use
- Brief hover/focus hint bubbles anchored to interactive triggers.

## When NOT to Use
- Rich interactive content or forms — use `AcPopover` or `AcDialog`.

## Keyboard & Accessibility
- Backed by Reka UI `Tooltip` inside `_internal/reka.ts` (opens on hover/focus, closes on `Escape`).
- Propagates `AcConfigProvider` theme/preset/motion/dir onto Teleported content.

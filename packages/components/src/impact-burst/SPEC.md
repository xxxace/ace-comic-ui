# AcImpactBurst

- **Status**: beta
- **Category**: comic

## When to Use
- Wrapping buttons, icons, cards, or interactive controls to deliver an authentic one-shot comic explosion burst on click/trigger (multi-tone starburst rays + comic dust puffs + flying ink shards + optional SFX label).

## When NOT to Use
- Never auto-loop continuously (WCAG 2.3.1: `< 3Hz`).
- Do NOT auto-populate fabricated SFX text — pass `sfx` prop or `#sfx` slot explicitly only when your product wants text.

## Keyboard & Accessibility
- Triggering works via bubbling click/pointer events or imperative `trigger()` expose.
- The explosion FX layer is strictly `aria-hidden="true"` and `pointer-events: none` so it never blocks clicks or causes layout shift.
- Respects `prefers-reduced-motion: reduce` and `AcConfigProvider` `motion="reduced" | "none"` (suppresses explosion animation cleanly).
- Rapid clicks restart the burst smoothly (interruptible).

## Design Tokens
- `--ac-burst-primary`, `--ac-burst-secondary`, `--ac-burst-ink`, `--ac-burst-surface`

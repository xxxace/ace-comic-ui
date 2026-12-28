# AcPanel

- **Status**: beta
- **Category**: comic

## When to Use
- Framing comic dialogue feeds, inbox cards, status boards, or manga panel compositions with optional corner halftone dots and hard offset shadows.

## When NOT to Use
- Scroll-clipping carousels or media crops — `AcPanel` defaults to `overflow: visible` so hard shadows, tilt, and nested `AcSpeechBubble` tails are never clipped.
- Interactive clickable actions — wrap interactive elements inside, do not attach click handlers to a plain panel.

## Keyboard & Accessibility
- Pure structural container (`div` / `section` / `article` / `aside` / `main`).
- Halftone dot texture lives on a decorative `::after` pseudo-element (`pointer-events: none`) fading away from primary content to keep text contrast WCAG AA/AAA safe.

## Design Tokens
- `--ac-panel-bg`, `--ac-panel-border-color`, `--ac-panel-border-width`, `--ac-panel-radius`, `--ac-panel-shadow-offset`, `--ac-panel-shadow-color`, `--ac-panel-padding`

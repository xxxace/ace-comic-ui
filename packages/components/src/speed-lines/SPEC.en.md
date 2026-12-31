# AcSpeedLines

- **Status**: beta
- **Category**: comic

## When to Use
- Dramatic comic focus rays behind hero callouts, burst feedback banners, or horizontal action lines.

## When NOT to Use
- Never loop rapid strobing flash animations (WCAG 2.3.1: `< 3Hz`). Use one-shot `trigger` or subtle static rays.

## Keyboard & Accessibility
- Decorative layer renders `aria-hidden="true"` and `pointer-events: none`.
- Respects `prefers-reduced-motion: reduce` and `@media print`.

## Design Tokens
- `--ac-speedlines-color`, `--ac-speedlines-accent`, `--ac-speedlines-opacity`

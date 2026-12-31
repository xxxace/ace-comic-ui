# AcHalftone

- **Status**: beta
- **Category**: comic

## When to Use
- Applying integral cel-shaded comic screen-tone shading tucked tightly along the bottom-right corner, top-right corner, bottom arc, or edge of a component surface (NOT a full-page wallpaper background).

## When NOT to Use
- Behind small body text without a solid contrasting base — always keep dots tucked toward edges or decorative zones.

## Keyboard & Accessibility
- Purely decorative (`aria-hidden="true"` and `pointer-events: none` on the dot layer).
- Automatically hidden under `@media forced-colors: active` and `@media print`.

## Design Tokens
- `--ac-halftone-color`, `--ac-halftone-size`, `--ac-halftone-dot`

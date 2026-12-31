# AcCard

- **Status**: beta
- **Category**: core

## When to Use
- Structured comic cards with header/body/footer slots (e.g., `收件箱·2`, `夏日相册 248 FILES` removable card).
- Default surface is clean solid white/dark — opt into `screentone="corner"` only when integral comic rim-shading is desired.

## When NOT to Use
- Free-form bare comic framing panels — use `AcPanel`.

## Keyboard & Accessibility
- Uses semantic `<article>` by default (customizable via `as`).
- Static unless `interactive` is explicitly set (keeps hover lift inside `@media (hover: hover)`).

## Design Tokens
- `--ac-card-bg`, `--ac-card-border-color`, `--ac-card-radius`, `--ac-card-shadow-color`, `--ac-card-shadow-offset`

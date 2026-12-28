# AcButton

- **Status**: beta
- **Category**: core

## When to Use
- Primary/secondary comic-styled interactive actions (`必杀确认`, submit, toolbar triggers, icon actions).
- Destructive actions (`danger` / `impact` variants) and compact pill CTA controls.

## When NOT to Use
- Pure page navigation links with no button action — use semantic `<a>` or `variant="link"` thoughtfully.
- Grouping toggleable options (`日 / 周 / 月`) — use `AcSegmented` (Cluster C5).
- Never replace with `<div @click>`.

## Keyboard & Accessibility
- Uses native `<button type="button">` by default (`Enter` / `Space` activation built in).
- Exposes `aria-busy="true"` when `loading` is active and suppresses duplicate clicks.
- Icon-only buttons (`iconOnly`) MUST provide `aria-label` or `aria-labelledby` (dev warning emitted if missing).
- Clear double-layer `:focus-visible` ring using `--ac-color-focus-ring` separated from ink border.

## Design Tokens
- `--ac-button-bg`, `--ac-button-color`, `--ac-button-border-color`, `--ac-button-shadow-color`, `--ac-button-radius`, `--ac-button-shadow-offset`

# AcDialog

- **Status**: beta
- **Category**: overlay

## When to Use
- Modal confirmation panels, comic achievement/result popups (`完成!!`), forms, or focused tasks requiring backdrop lock and focus trapping.
- Use `<AcDialog v-model:open title="...">` for 90% of use cases; switch to composable primitives (`AcDialogRoot`, `AcDialogTrigger`, `AcDialogContent`, `AcDialogTitle`, `AcDialogDescription`, `AcDialogClose`, ...) for custom layouts.

## When NOT to Use
- Brief non-blocking feedback messages — use `AcToast` (Cluster C7).
- Contextual hover hints or anchored menus — use `AcTooltip` / `AcPopover`.

## Keyboard & Accessibility
- Backed by Reka UI `Dialog` inside `src/_internal/reka.ts` (ADR-0001).
- Traps Tab focus inside open content, closes on `Escape` and overlay click, and restores focus to trigger on close.
- Always propagates `AcConfigProvider` `data-theme`, `data-ac-preset`, `data-ac-motion`, and `dir` onto Teleported overlay and content roots.
- Close button label defaults to localized `dialogClose` (`关闭` / `Close`).

## Design Tokens
- `--ac-dialog-bg`, `--ac-dialog-border-color`, `--ac-dialog-border-width`, `--ac-dialog-radius`, `--ac-dialog-shadow-color`, `--ac-dialog-shadow-offset`, `--ac-dialog-max-width`

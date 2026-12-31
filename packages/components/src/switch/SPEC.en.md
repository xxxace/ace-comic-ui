# AcSwitch

- **Status**: beta
- **Category**: form

## When to Use
- Binary on/off toggles matching the comic pill toggle (`消息通知 开!`).

## When NOT to Use
- Multi-option choices — use `AcRadioGroup` or `AcSegmented`.

## Keyboard & Accessibility
- Backed by Reka UI `SwitchRoot`/`SwitchThumb` inside `_internal/reka.ts`.
- Supports `Space` / `Enter` toggle, `useFormField`, and clear `:focus-visible` indicator.

## Design Tokens
- `--ac-switch-bg`, `--ac-switch-thumb-bg`, `--ac-switch-border-color`

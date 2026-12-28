# AcInput

- **Status**: beta
- **Category**: form

## When to Use
- Single-line comic pill text inputs (`输入指令，按回车发射...`), search fields, or password/number entry wired to `useFormField`.

## When NOT to Use
- Multi-line paragraphs — use `AcTextarea`.
- Selection from fixed choices — use `AcSelect` or `AcRadioGroup`.

## Keyboard & Accessibility
- Native `<input>` with `useFormField` wiring (`id`, `name`, `disabled`, `readonly`, `required`, `aria-invalid`, `aria-describedby`).
- Optional clear button uses native `<button type="button">` with accessible label.

## Design Tokens
- `--ac-input-bg`, `--ac-input-color`, `--ac-input-border-color`, `--ac-input-radius`, `--ac-input-shadow-color`

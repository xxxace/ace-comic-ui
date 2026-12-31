# AcInput

- **Status**: beta
- **Category**: form

## 何时使用
- 单行漫画药丸形文本输入框（`输入指令，按回车发射...`）、搜索框，或接入 `useFormField` 的密码/数字输入。

## 何时不要使用
- 多行段落——使用 `AcTextarea`。
- 从固定选项中选择——使用 `AcSelect` 或 `AcRadioGroup`。

## 键盘与无障碍
- 原生 `<input>`，接入 `useFormField`（`id`、`name`、`disabled`、`readonly`、`required`、`aria-invalid`、`aria-describedby`）。
- 可选的清除按钮使用原生 `<button type="button">`，并带无障碍标签。

## 设计令牌
- `--ac-input-bg`, `--ac-input-color`, `--ac-input-border-color`, `--ac-input-radius`, `--ac-input-shadow-color`

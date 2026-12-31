# AcCheckbox

- **Status**: beta
- **Category**: form

## 何时使用
- 带柔和圆角方形墨线边框的二元选择（`记住登录状态`）。

## 键盘与无障碍
- 底层由 `_internal/reka.ts` 中的 Reka UI `CheckboxRoot` / `CheckboxIndicator` 提供支持。
- 支持 checked / unchecked / `'indeterminate'` 状态、键盘 `Space` 以及 `useFormField`。

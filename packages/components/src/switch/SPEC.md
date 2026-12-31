# AcSwitch

- **Status**: beta
- **Category**: form

## 何时使用
- 二元开关切换，与漫画风胶囊开关保持一致（`消息通知 开!`）。

## 何时不要使用
- 多选项选择——请使用 `AcRadioGroup` 或 `AcSegmented`。

## 键盘与无障碍
- 底层由 Reka UI 的 `SwitchRoot`/`SwitchThumb` 实现，封装在 `_internal/reka.ts` 内。
- 支持 `Space` / `Enter` 切换、`useFormField`，以及清晰的 `:focus-visible` 指示。

## 设计令牌
- `--ac-switch-bg`, `--ac-switch-thumb-bg`, `--ac-switch-border-color`

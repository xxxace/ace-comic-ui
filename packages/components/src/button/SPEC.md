# AcButton

- **Status**: beta
- **Category**: core

## 何时使用
- 主／次漫画风交互操作（`必杀确认`、提交、工具栏触发器、图标操作）。
- 破坏性操作（`danger` / `impact` 变体）以及紧凑的胶囊形 CTA 控件。

## 何时不要使用
- 没有按钮行为的纯页面跳转链接——请酌情使用语义化 `<a>` 或 `variant="link"`。
- 对可切换选项进行分组（`日 / 周 / 月`）——请使用 `AcSegmented`（Cluster C5）。
- 切勿用 `<div @click>` 替代。

## 键盘与无障碍
- 默认使用原生 `<button type="button">`（内置 `Enter` / `Space` 激活）。
- `loading` 激活时暴露 `aria-busy="true"` 并抑制重复点击。
- 纯图标按钮（`iconOnly`）必须提供 `aria-label` 或 `aria-labelledby`（缺失时会发出开发警告）。
- 使用 `--ac-color-focus-ring` 呈现清晰的双层 `:focus-visible` 焦点环，与墨线边框分离。

## 设计令牌
- `--ac-button-bg`, `--ac-button-color`, `--ac-button-border-color`, `--ac-button-shadow-color`, `--ac-button-radius`, `--ac-button-shadow-offset`

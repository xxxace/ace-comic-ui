# AcToast

- **Status**: beta
- **Category**: overlay

## 何时使用
- 短暂的反馈横幅（`已归档保存`，可选 `撤销` 操作按钮）。
- 在 `<AcConfigProvider>` 内挂载一次 `<AcToaster />`，然后调用 `useAcToast().show(...)` 或 `createComicFeedback()`。

## 键盘与无障碍
- 底层由 Reka UI 的 `Toast` 实现，封装在 `_internal/reka.ts` 内（实时区域播报 + 键盘关闭 + 悬停暂停）。
- SSR 安全：使用作用域内的 `provide`/`inject` 总线，并为 Pinia / Axios 拦截器提供仅在客户端生效的全局兜底。

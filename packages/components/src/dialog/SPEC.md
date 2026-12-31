# AcDialog

- **Status**: beta
- **Category**: overlay

## 何时使用
- 模态确认面板、漫画成就/结果弹窗（`完成!!`）、表单，或需要锁定背景与焦点陷阱的专注型任务。
- 90% 的场景使用 `<AcDialog v-model:open title="...">`；自定义布局时改用可组合的基础部件（`AcDialogRoot`、`AcDialogTrigger`、`AcDialogContent`、`AcDialogTitle`、`AcDialogDescription`、`AcDialogClose`、...）。

## 何时不要使用
- 简短的非阻塞反馈消息——请使用 `AcToast`（Cluster C7）。
- 上下文悬停提示或锚定菜单——请使用 `AcTooltip` / `AcPopover`。

## 键盘与无障碍
- 底层由 `src/_internal/reka.ts` 中的 Reka UI `Dialog` 提供（ADR-0001）。
- 打开时将 Tab 焦点限制在内容内，支持 `Escape` 与点击遮罩关闭，关闭后焦点回到触发元素。
- 始终将 `AcConfigProvider` 的 `data-theme`、`data-ac-preset`、`data-ac-motion` 与 `dir` 透传到 Teleport 的遮罩与内容根节点。
- 关闭按钮标签默认使用本地化的 `dialogClose`（`关闭` / `Close`）。

## 设计令牌
- `--ac-dialog-bg`, `--ac-dialog-border-color`, `--ac-dialog-border-width`, `--ac-dialog-radius`, `--ac-dialog-shadow-color`, `--ac-dialog-shadow-offset`, `--ac-dialog-max-width`

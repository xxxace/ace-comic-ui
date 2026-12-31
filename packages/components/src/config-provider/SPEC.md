# AcConfigProvider

- **Status**: alpha
- **Category**: core

## 何时使用
- 包裹应用根节点（或局部主题子树），用于控制明/暗主题、漫画预设、动效偏好、z-index 基准、Teleport 目标，以及可选的 `soundAdapter`。

## 何时不要使用
- 不要用它尝试在运行时重命名静态 `.ac-*` CSS 前缀（ADR-0002）。

## 键盘与无障碍
- 正确透传 `data-theme`、`data-ac-preset` 与 `dir`，使作用域内的 Portal 保持主题与无障碍特性。

## 设计令牌
- `--ac-color-surface`
- `--ac-color-ink`

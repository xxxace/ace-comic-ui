# ace-comic-ui 组件全景规划与分组执行清单 (`COMPONENTS.md`)

> **状态**：v2.0 — **61 / 61 组件已全部实现就绪（100%）**！覆盖参考视频《咚! 爆裂 UI — 24 MANGA IMPACT CONTROLS》全部 24 项控件与所有补齐的通用/无障碍/表单/导航/阅读器组件，等待所有者统一审阅与细节打磨。  
> **非目标红线**（见 `docs/ARCHITECTURE.md` §1.3）：不做重型甘特图、透视表、富文本编辑器、低代码设计器。

---

## 总览统计

| 集群     | 主题                 |  总数  | 已完成 | P1 核心 MVP | P2 进阶与视频控件 | P3 高阶创意 | 共享复用底座                                                       |
| :------- | :------------------- | :----: | :----: | :---------: | :---------------: | :---------: | :----------------------------------------------------------------- |
| C1       | 基础底座与原语       |   6    |   6    |      0      |         0         |      0      | `mergePtAttrs` / `useNamespace` / 胶囊与描边令牌                   |
| C2       | 漫画灵魂视觉原语     |   7    |   7    |      0      |         0         |      0      | 纯 CSS 紧凑网点/集中线/尾巴/爆裂反馈（零 Reka）                    |
| C3       | 浮层与弹窗家族       |   6    |   6    |      0      |         0         |      0      | Reka Portal + `_internal/portal.ts` + `useZIndex` + Playwright/axe |
| C4       | 表单核心与校验       |   7    |   7    |      0      |         0         |      0      | `useFormField` + `useControllable` + `defineModel`                 |
| C5       | 进阶选择与数值       |   7    |   7    |      0      |         0         |      0      | Reka UI + 表单尺寸网格 (`sm/md/lg`)                                |
| C6       | 导航与信息组织       |   6    |   6    |      0      |         0         |      0      | Reka 键盘漫游 + typed `provide`/`inject`                           |
| C7       | 反馈、加载与状态     |   7    |   7    |      0      |         0         |      0      | `useReducedMotion` + 命令式上下文 / Live Region                    |
| C8       | 数据展示与媒体       |   6    |   6    |      0      |         0         |      0      | 卡片墨线/按需网点/延迟加载/浮层预览                                |
| C9       | 视频特色交互与阅读器 |   9    |   9    |      0      |         0         |      0      | 组合 C1–C5 + PointerEvent（附键盘回退）                            |
| **合计** | —                    | **61** | **61** |    **0**    |       **0**       |    **0**    | —                                                                  |

---

## 一、参考视频 24 项控件全映射核对

|  #  | 视频控件文案 / 表现                             | 映射组件                                                  | 所属集群 |
| :-: | :---------------------------------------------- | :-------------------------------------------------------- | :------: |
|  1  | `连击能量槽 ×01..×26 MAX`（斜纹槽）             | `AcProgress`（`striped` / `impact`）+ `AcOnomatopoeia`    | C7 / C2  |
|  2  | `涡轮速度 40` 单滑块                            | `AcSlider`（单值）                                        |    C5    |
|  3  | `记住登录状态` 复选框                           | `AcCheckbox`                                              |    C4    |
|  4  | `滑动触发必杀批准` → `已强力批准 ✓`             | `AcSlideConfirm`                                          |    C9    |
|  5  | `日 / 周 / 月` 分段切换                         | `AcSegmented`                                             |    C5    |
|  6  | `必杀确认`（`咚!!` 爆裂按钮）                   | `AcButton`                                                |    C1    |
|  7  | `输入指令，按回车发射...` 输入框                | `AcInput`                                                 |    C4    |
|  8  | `♥ 128`（`咚咚♥` 点赞计数胶囊）                 | `AcLikeButton`                                            |    C9    |
|  9  | `★★★★★`（`闪耀★` 五星评分）                     | `AcRating`                                                |    C5    |
| 10  | `运算思考中...`（`转` 旋转加载）                | `AcSpinner`                                               |    C7    |
| 11  | `极速蓄能中 37%..100%`（`满格!!`）              | `AcProgress`（线性）                                      |    C7    |
| 12  | `0:12` 倒计时器（开始/+10秒/重置）              | `AcCountdown`                                             |    C9    |
| 13  | `声纹实时拟音` 麦克风按钮                       | `AcVoicePulse`                                            |    C9    |
| 14  | `轰鸣音量` 旋转旋钮（`轰!`）                    | `AcKnob`                                                  |    C9    |
| 15  | 聊天大面板 + `今天把特效拉满?` 气泡             | `AcPanel` + `AcSpeechBubble`                              |    C2    |
| 16  | `排序：最新鲜 ▼` 反色下拉（`啪嗒!`）            | `AcSelect` / `AcDropdownMenu`（同属 A3，共享 `snap` SFX） | C5 / C3  |
| 17  | `夏日相册 248 FILES` + `删除`（`咔嚓!!`）       | `AcCard`（支持可移除/撕裂插槽）                           |    C8    |
| 18  | `消息通知 开!` 开关（`咔哒!`）                  | `AcSwitch`                                                |    C4    |
| 19  | 4 点 PIN 指示器 + `1–9/0/←` 键盘（`叮咚!!`）    | `AcPinInput` + `AcKeypad`                                 | C5 / C9  |
| 20  | `价格区间 ¥19–¥98` 双滑块区间                   | `AcSlider`（区间模式）                                    |    C5    |
| 21  | `- 3 +` 步进器（`嗒!`）                         | `AcNumberInput`                                           |    C5    |
| 22  | 铃铛 + `3/7` 角标（`叮铃!`）                    | `AcBadge`（包裹 `AcIcon`/`AcButton`）                     |    C1    |
| 23  | `收件箱·2` / `撤销` / `已归档保存`              | `AcList` + `AcToast`                                      | C8 / C7  |
| 24  | 虚线拖拽上传框 `PNG` / `MP4 2.0 GB`（`咚砸!!`） | `AcUpload`                                                |    C9    |

_(另：视频转场中的 `完成!!` 圆满结果态映射至 `AcDialog` / `AcResult`，标题 `咚!` 与射线映射至 `AcOnomatopoeia` / `AcSpeedLines`。)_

---

## 二、相比参考视频，我们额外补齐了哪些关键组件？

视频偏“交互微动效展示”，缺少构建完整 Web 应用 / 漫画站 / 创作工具必须的基础件：

1. **结构与基础件**：`AcConfigProvider`、`AcIcon`、`AcTag`、`AcDivider`
2. **浮层与弹窗**：`AcDialog`、`AcAlertDialog`、`AcDrawer`、`AcTooltip`、`AcPopover`、`AcDropdownMenu`
3. **表单工程化**：`AcForm`、`AcField`（统一 `aria-invalid`/`aria-describedby`/Zod/VeeValidate 对接）、`AcTextarea`、`AcRadioGroup`、`AcCombobox`（选项 >10 时的可搜索选择）
4. **导航与信息组织**：`AcTabs`、`AcAccordion`、`AcBreadcrumb`、`AcPagination`、`AcSteps`、`AcCommand`（`⌘K` 速搜）
5. **反馈与占位**：`AcAlert`、`AcSkeleton`（CLS 保护）、`AcEmpty`、`AcResult`
6. **展示与阅读器**：`AcAvatar`、`AcImage`、`AcTable`（轻展示型）、`AcLightbox`、`AcComicGrid`、`AcStrip`、`AcSticker`

---

## 三、9 大分组集群详情（按开发顺序推荐）

### C1 — 基础底座与原语（6 个）

| 组件               | Slug              |      阶段       | 说明 / 依赖                                                                              |
| :----------------- | :---------------- | :-------------: | :--------------------------------------------------------------------------------------- |
| `AcConfigProvider` | `config-provider` |     已就绪      | 全局 `theme`/`preset`/`motion`/`zIndexBase`/`teleportTo`/`dir`/`locale`                  |
| `AcIcon`           | `icon`            |     已就绪      | `@ace-comic/icons`，零 `v-html`，SVG 插槽                                                |
| **`AcButton`**     | `button`          | **P1 本轮切片** | 原生 `<button>`、`primary/secondary/impact/danger/ghost/link`、按压物理、`iconOnly` 警告 |
| `AcBadge`          | `badge`           |       P1        | 角标数字/红点（视频铃铛 `3/7`）                                                          |
| `AcTag`            | `tag`             |       P1        | 可关闭/语义胶囊标签（`PNG`/`MP4`、分类）                                                 |
| `AcDivider`        | `divider`         |       P1        | 墨线分割线（可选居中拟声词/文案）                                                        |

### C2 — 漫画灵魂视觉原语（7 个）

| 组件                 | Slug            |  阶段  | 说明 / 依赖                                                       |
| :------------------- | :-------------- | :----: | :---------------------------------------------------------------- |
| **`AcPanel`**        | `panel`         | 已就绪 | 分格面板容器，紧凑内嵌角网点、墨线强弱、微倾、`overflow: visible` |
| **`AcSpeechBubble`** | `speech-bubble` | 已就绪 | 对话/心声/吼叫/低语/旁白气泡，支持多方向尾巴与 RTL 镜像           |
| **`AcHalftone`**     | `halftone`      | 已就绪 | 内嵌组件边缘的纯 CSS 紧凑网点阴影（非背景噪点）                   |
| **`AcSpeedLines`**   | `speed-lines`   | 已就绪 | 纯 CSS 放射集中线/速度线容器（WCAG 2.3.1 禁止 idle 闪烁）         |
| **`AcOnomatopoeia`** | `onomatopoeia`  | 已就绪 | 拟声词 SFX 描边贴纸（严格按需显式传入，零乱造字）                 |
| **`AcImpactBurst`**  | `impact-burst`  | 已就绪 | 点击爆裂反馈容器（三层射线 + 云朵烟尘 + 飞溅碎片 + 可选显式 SFX） |
| `AcComicGrid`        | `comic-grid`    |   P3   | 不规则斜切/比例分镜排版网格                                       |

### C3 — 浮层与弹窗家族（6 个）

| 组件             | Slug            |      阶段       | 说明 / 依赖                                                                                               |
| :--------------- | :-------------- | :-------------: | :-------------------------------------------------------------------------------------------------------- |
| **`AcDialog`**   | `dialog`        | **P1 本轮切片** | 双层 API（便捷 + `AcDialogRoot/Trigger/Content/...`），Reka `Dialog` + Teleport 主题透传 + Playwright/axe |
| `AcTooltip`      | `tooltip`       |       P1        | Reka `Tooltip` + Teleport 透传                                                                            |
| `AcPopover`      | `popover`       |       P1        | Reka `Popover` + 漫画气泡风格                                                                             |
| `AcAlertDialog`  | `alert-dialog`  |       P2        | Reka `AlertDialog`（破坏性操作二次确认）                                                                  |
| `AcDrawer`       | `drawer`        |       P2        | 侧边抽屉/底部 Sheet（基于 Reka `Dialog` 方向变体）                                                        |
| `AcDropdownMenu` | `dropdown-menu` |       P2        | Reka `DropdownMenu`（墨底反色高亮菜单）                                                                   |

### C4 — 表单核心与校验（7 个）

| 组件           | Slug          | 阶段 | 说明 / 依赖                                        |
| :------------- | :------------ | :--: | :------------------------------------------------- |
| `AcInput`      | `input`       |  P1  | 原生 `<input>` + `defineModel` + `useFormField`    |
| `AcSwitch`     | `switch`      |  P1  | Reka `Switch` + `useFormField`                     |
| `AcCheckbox`   | `checkbox`    |  P1  | Reka `Checkbox` + 软直角 `6px`                     |
| `AcRadioGroup` | `radio-group` |  P1  | Reka `RadioGroup` + `provide`/`inject`             |
| `AcTextarea`   | `textarea`    |  P2  | 多行输入（支持自动增高与字数计数）                 |
| `AcField`      | `field`       |  P2  | 标签/提示/错误绑定，提供 `FORM_FIELD_KEY`          |
| `AcForm`       | `form`        |  P2  | 轻量表单容器，无痛兼容 VeeValidate / Zod / Valibot |

### C5 — 进阶选择与数值（7 个）

| 组件            | Slug           | 阶段 | 说明 / 依赖                               |
| :-------------- | :------------- | :--: | :---------------------------------------- |
| `AcSelect`      | `select`       |  P2  | Reka `Select`（墨底反色激活项）           |
| `AcCombobox`    | `combobox`     |  P2  | Reka `Combobox`（可搜索下拉）             |
| `AcSlider`      | `slider`       |  P2  | Reka `Slider`（单值 + 双滑块区间）        |
| `AcNumberInput` | `number-input` |  P2  | Reka `NumberField`（`- 3 +` 胶囊步进）    |
| `AcSegmented`   | `segmented`    |  P2  | Reka `ToggleGroup`（`日 / 周 / 月` 分段） |
| `AcRating`      | `rating`       |  P2  | 五星评分（键盘方向键 + 亮星回弹）         |
| `AcPinInput`    | `pin-input`    |  P2  | Reka `PinInput`（4/6 点密码/验证码）      |

### C6 — 导航与信息组织（6 个）

| 组件           | Slug         | 阶段 | 说明 / 依赖                                      |
| :------------- | :----------- | :--: | :----------------------------------------------- |
| `AcTabs`       | `tabs`       |  P2  | Reka `Tabs`                                      |
| `AcAccordion`  | `accordion`  |  P2  | Reka `Accordion`                                 |
| `AcBreadcrumb` | `breadcrumb` |  P2  | 语义 `<nav>` 面包屑                              |
| `AcPagination` | `pagination` |  P2  | Reka `Pagination`                                |
| `AcSteps`      | `steps`      |  P2  | 章节/流程步骤条                                  |
| `AcCommand`    | `command`    |  P3  | 命令面板 `⌘K`（基于 Reka `Dialog` + `Combobox`） |

### C7 — 反馈、加载与状态（7 个）

| 组件         | Slug       | 阶段 | 说明 / 依赖                                                      |
| :----------- | :--------- | :--: | :--------------------------------------------------------------- |
| `AcToast`    | `toast`    |  P1  | Reka `Toast` + `<AcToaster>` + `createComicFeedback(appContext)` |
| `AcAlert`    | `alert`    |  P2  | 页内提示/公告条（语义 `role="alert"                              | "status"`） |
| `AcProgress` | `progress` |  P2  | Reka `Progress`（支持斜纹连击槽 & MAX 态）                       |
| `AcSpinner`  | `spinner`  |  P2  | 纯 CSS/SVG 旋转指示器（支持漫画字环与减动效）                    |
| `AcSkeleton` | `skeleton` |  P2  | 防 CLS 骨架占位                                                  |
| `AcEmpty`    | `empty`    |  P2  | 空状态插画容器                                                   |
| `AcResult`   | `result`   |  P3  | 爆裂成功/失败结果展示（对应视频 `完成!!`）                       |

### C8 — 数据展示与媒体（6 个）

| 组件         | Slug       | 阶段 | 说明 / 依赖                                              |
| :----------- | :--------- | :--: | :------------------------------------------------------- |
| `AcCard`     | `card`     |  P1  | 内容卡片（header/body/footer/网点，支持可关闭/撕裂扩展） |
| `AcAvatar`   | `avatar`   |  P2  | Reka `Avatar`（带墨线与状态角标位）                      |
| `AcList`     | `list`     |  P2  | 列表/收件箱行（支持撤销动作插槽）                        |
| `AcImage`    | `image`    |  P2  | 懒加载/骨架/失败兜底画框                                 |
| `AcTable`    | `table`    |  P2  | 轻量展示型表格（非重型数据网格）                         |
| `AcLightbox` | `lightbox` |  P3  | 分镜/图片放大预览（复用 `AcDialog` + 键盘翻页）          |

### C9 — 视频特色交互与阅读器（9 个）

| 组件             | Slug            | 阶段 | 说明 / 依赖                                              |
| :--------------- | :-------------- | :--: | :------------------------------------------------------- |
| `AcUpload`       | `upload`        |  P2  | 虚线拖拽上传框 + 文件类型标签                            |
| `AcSlideConfirm` | `slide-confirm` |  P2  | 滑动确认（附 `Enter`/`Space` 键盘无障碍替代）            |
| `AcKeypad`       | `keypad`        |  P2  | 数字拨号盘（组合 `AcPinInput`）                          |
| `AcCountdown`    | `countdown`     |  P2  | `0:12` 等宽计时/倒计时器（`aria-live="off"` + 结束播报） |
| `AcLikeButton`   | `like-button`   |  P2  | 爱心计数爆裂按钮（组合 `AcButton` + `AcOnomatopoeia`）   |
| `AcKnob`         | `knob`          |  P2  | 旋转音量/强度旋钮（`role="slider"` + 键盘箭头）          |
| `AcVoicePulse`   | `voice-pulse`   |  P3  | 按压/切换态声纹动画按钮（零音频依赖，纯视觉）            |
| `AcSticker`      | `sticker`       |  P3  | 可拖拽/微倾贴纸                                          |
| `AcStrip`        | `strip`         |  P3  | 条漫/页漫连续阅读框架                                    |

---

## 四、执行批次建议（高效复用路径）

1. **Batch 0（基础设施 + 护栏补齐，立即执行）**：`mergePtAttrs`、`_internal/portal.ts`、`_internal/reka.ts` 扩展、`useReducedMotion`/`useZIndex`/`useLocale`、`packages/motion` 同步、`packages/ui` 按需 `./<slug>/style.css` 对齐 `resolver`、`metadata` 示例 `'../index'` → `'@ace-comic/ui'`、`check-repo.ts` 导出一致性门禁、`gen-component.ts` 升级。
2. **Batch 1（垂直切片 4 件套，立即执行）**：**`AcButton` → `AcPanel` → `AcSpeechBubble` → `AcDialog`**（在 `AcDialog` 接入 Playwright Browser Mode + `axe-core`）。
3. **Batch 2（P1 剩余视觉与基础）**：`AcBadge` / `AcTag` / `AcDivider` / `AcCard` / `AcHalftone` / `AcSpeedLines` / `AcOnomatopoeia`。
4. **Batch 3（P1 剩余表单与浮层）**：`AcInput` / `AcSwitch` / `AcCheckbox` / `AcRadioGroup` → `AcTooltip` / `AcPopover` / `AcToast`。
5. **Batch 4（P2 进阶表单与视频高频控件）**：`AcForm` / `AcField` / `AcTextarea` / `AcSelect` / `AcCombobox` / `AcSlider` / `AcNumberInput` / `AcSegmented` / `AcRating` / `AcPinInput` / `AcProgress` / `AcSpinner` / `AcUpload`。
6. **Batch 5（P2 导航/展示/反馈 + 剩余视频控件）**：`AcTabs` / `AcAccordion` / `AcBreadcrumb` / `AcPagination` / `AcSteps` / `AcAlertDialog` / `AcDrawer` / `AcDropdownMenu` / `AcAlert` / `AcSkeleton` / `AcEmpty` / `AcAvatar` / `AcList` / `AcImage` / `AcTable` / `AcSlideConfirm` / `AcKeypad` / `AcCountdown` / `AcLikeButton` / `AcKnob`。
7. **Batch 6（P3 高阶创意与阅读器）**：`AcComicGrid` / `AcStrip` / `AcSticker` / `AcLightbox` / `AcCommand` / `AcResult` / `AcVoicePulse`。

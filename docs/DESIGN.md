# ace-comic-ui Design System (`DESIGN.md`)

> **状态**：v1.0 Draft — 已基于参考视频《咚! 爆裂 UI — 24 MANGA IMPACT CONTROLS》（`@P.p`，1280×720 / 30fps / 14.03s）完成像素级视觉拆解，并按所有者偏好**彻底去除黄色纸底与黄色硬阴影**，升级为冷白中性漫画基底 + 电光蓝/电青/绯红多预设体系。待所有者快速对齐参数后进入首批组件垂直切片开发。

---

## 1. 参考视频视觉拆解（原稿特征 vs. 本库取舍）

| 维度                       | 参考视频实测值（1280×720）                                                                                              | 本库决策                                                                                                                                      |
| :------------------------- | :---------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------- |
| **纸张画布底色**           | 暖黄奶油纸 `#FBF6EF` / `#F9F4ED`（带微弱纸纹噪点）                                                                      | **舍弃黄底** → 默认冷白画布 `#F3F5F9` + 纯白控件面 `#FFFFFF`                                                                                  |
| **核心墨色**               | 冷黑 `#0D0C0F` / `#000000`（边框、文字、激活态填充、角标）                                                              | **保留并统一** → 冷黑 `#0D0E14`（暗黑模式反色为粉白墨 `#F4F6FA`）                                                                             |
| **硬阴影与 SFX 底衬**      | 高饱和黄 `#FFE32B` / `#FEE230`（向右下偏移约 `+3px, +3px`）                                                             | **舍弃黄色阴影** → 默认纯墨黑硬阴影 `#0D0E14`（清爽日漫原稿质感），`primary`/`impact` 变体及预设支持电光蓝/绯红/电青彩印阴影                  |
| **爆裂强调色**             | 绯红/珊瑚红 `#FC2749` / `#FF253F`（MAX、连击、`咔嚓!!`、`删除`）                                                        | **保留并校准对比度** → `#DC264C`（白字对比度 `4.75:1` AA，贴近参考色感）                                                                      |
| **网点与速度线**           | 面板右下角对角渐隐中性灰网点（间距约 `6–8px`）；爆裂态放射集中线                                                        | **保留并纯 CSS 化** → `radial-gradient` + `mask-image` 网点、`repeating-conic-gradient` 集中线（零海量 DOM）                                  |
| **几何轮廓**               | 按钮/输入/开关/进度条/分段器均为**全胶囊 `pill`**；面板/下拉/收件箱为**大圆角矩形 `12–16px`**；复选框为**软直角 `6px`** | **完整吸收**（区别于尖锐 0px 野兽派，更接近现代二次元清爽手感）                                                                               |
| **墨线粗细**               | 实测 `2px` 实芯 + `1px` 抗锯齿边缘 ≈ `2px–2.5px`                                                                        | **确立阶梯** → `1px / 1.5px / 2px（默认）/ 3px（弹窗/强面板）/ 4px（海报爆裂）`                                                               |
| **动效节奏（10fps 逐帧）** | `咚!!` 点击与 `咔嚓!!` 撕裂均在 **0–100ms 瞬爆到位**，保持约 **300ms 冲击定格**，随后 **300–400ms 烟云/射线淡出**       | **吸收并守住可中断/减动效红线** → `press: 80ms`, `snappy: 140ms`, `pop: 220ms`, `panel: 280ms`, `impact: 420ms`；仅动画 `transform`/`opacity` |

---

## 2. 调色板、明暗反色与预设体系（零黄底）

> 所有令牌以 W3C DTCG JSON 维护于 `packages/tokens/src/`，由 Style Dictionary v5（`outputReferences: true`）编译。

### 2.1 默认主题 `default`（Neo Manga / 冷白电青）

#### Light Mode（`:root, [data-theme="light"]`）

| 语义令牌                                  | 指向色值              | 用途                                     | 关键对比度验证（WCAG 2.2）                      |
| :---------------------------------------- | :-------------------- | :--------------------------------------- | :---------------------------------------------- |
| `--ac-color-canvas`                       | `#F3F5F9`             | 页面冷白画布底色                         | `ink` / `canvas` = **17.65:1 (AAA)**            |
| `--ac-color-surface`                      | `#FFFFFF`             | 按钮、卡片、面板纯白面                   | `ink` / `surface` = **19.27:1 (AAA)**           |
| `--ac-color-surface-muted`                | `#EBF0F7`             | 次级底衬、悬停行、凹槽                   | `ink-muted` / `surface-muted` = **6.62:1 (AA)** |
| `--ac-color-ink`                          | `#0D0E14`             | 主文字、图标、黑底激活态                 | —                                               |
| `--ac-color-ink-muted`                    | `#4B5563`             | 副文本、占位提示、说明                   | `ink-muted` / `surface` = **7.56:1 (AAA)**      |
| `--ac-color-border`                       | `#0D0E14`             | 主墨线边框（`forced-colors` 可见）       | —                                               |
| `--ac-color-shadow`                       | `#0D0E14`             | 默认硬偏移阴影                           | —                                               |
| `--ac-color-shadow-accent`                | `#2563EB`             | 强调态/主操作彩印硬阴影                  | —                                               |
| `--ac-color-primary`                      | `#2563EB`             | 电光蓝主操作（替代黄高亮）               | `on-primary` `#FFF` = **5.17:1 (AA)**           |
| `--ac-color-secondary`                    | `#22D3EE`             | 电青辅色（SFX 贴纸衬底、装饰）           | `on-secondary` `#0D0E14` = **10.66:1 (AAA)**    |
| `--ac-color-impact` / `--ac-color-danger` | `#DC264C`             | 爆裂绯红（源自视频 `#FC2749`）/ 危险操作 | `on-impact` `#FFF` = **4.75:1 (AA)**            |
| `--ac-color-success`                      | `#047857`             | 完成态（emerald-700）                    | `#FFF` = **5.48:1 (AA)**                        |
| `--ac-color-warning`                      | `#C2410C`             | 警示态（焦橙，避开黄色）                 | `#FFF` = **5.18:1 (AA)**                        |
| `--ac-color-info`                         | `#0369A1`             | 信息态（深天青）                         | `#FFF` = **5.93:1 (AA)**                        |
| `--ac-color-focus-ring`                   | `#2563EB`             | `:focus-visible` 双层外环色              | 与墨黑边框高区分度                              |
| `--ac-color-halftone`                     | `rgba(13,14,20,0.16)` | 角落网点色                               | 严禁无衬底压字                                  |

#### Dark Mode（`[data-theme="dark"]` — 负片反色规范）

- 画布 `--ac-color-canvas`: `#0F1117`（冷夜炭黑，无褐黄偏色）
- 面板 `--ac-color-surface`: `#171A23`；浮层/高亮面 `--ac-color-surface-elevated`: `#222634`
- 反色粉白墨线/文字 `--ac-color-ink` / `--ac-color-border`: `#F4F6FA`（对比度 `16.06:1` / `17.44:1` AAA）
- 副文字 `--ac-color-ink-muted`: `#C6CFDE`（远高于 AA 阈值）
- **关键反色修正**：暗黑背景下若仍用纯黑阴影会“融进背景消失”，因此硬阴影改用实色板岩灰 **`#64748B`**（与画布对比度 `3.97:1`，保留扁平赛璐璐硬块层次，不糊发光），彩印阴影用 `#60A5FA`。
- 强调色全部提亮为 `-400` 阶并搭配深墨文字 `#0F1117`：`primary #60A5FA`（**7.42:1 AAA**）、`secondary #22D3EE`（**10.44:1 AAA**）、`impact/danger #FB7185`（**7.01:1 AAA**）、`success #34D399`（**9.82:1 AAA**）、`warning #FB923C`（**8.34:1 AAA**）、`info #38BDF8`（**8.81:1 AAA**）。

### 2.2 内置 3 套零黄底主题预设（`[data-ac-preset="..."]`）

| 预设名    | 风格定位                       | Light Primary / Secondary                                       | Shadow Accent | 适合场景                   |
| :-------- | :----------------------------- | :-------------------------------------------------------------- | :------------ | :------------------------- |
| `default` | **Neo Manga（冷白电青）**      | `#2563EB` 电光蓝 / `#22D3EE` 电青                               | `#2563EB`     | 通用应用、社区、创作工具   |
| `crimson` | **Shonen Crimson（热血绯红）** | `#DC264C` 绯红 / `#38BDF8` 天青                                 | `#DC264C`     | 游戏活动、宣传页、热漫专题 |
| `cyber`   | **Cyber Pop（次元电青）**      | `#0369A1` 深青（5.93:1 AA）/ `#06B6D4` 电青（深靛墨 `#0B1020`） | `#06B6D4`     | 赛博/科技二次元、播放器    |
| `mono`    | **G-Pen Mono（日漫原稿黑白）** | `#0A0A0A` 纯墨 / `#E4E4E7` 灰阶                                 | `#52525B`     | 极简漫画阅读器、黑白原稿风 |

> 若业务方未来需要波普黄底等自定义配色，可在应用层覆盖 `[data-ac-preset="custom"]`，核心包不默认内置黄色底。

---

## 3. 墨线、圆角与微倾几何

- **墨线宽阶梯**（`--ac-border-width-*`）：
  - `hairline`: `1px`（内分割线、静音轨道）
  - `sm`: `1.5px`（紧凑标签、徽标、气泡内嵌套）
  - `default` / `md`: `2px`（按钮、输入框、开关、复选框、常规卡片 — 对齐参考视频）
  - `strong` / `lg`: `3px`（弹窗框架、主面板、强冲击卡片、SFX 描边）
  - `impact` / `xl`: `4px`（海报标题框、爆裂状态）
- **圆角阶梯**（`--ac-radius-*`）：
  - `none`: `0px`（条漫/分镜无缝拼格）
  - `xs`: `4px`（小角标、极小徽章）
  - `sm`: `6px`（复选框 `--ac-radius-field`、键盘按键）
  - `md`: `12px`（卡片、下拉菜单、常规气泡、Toast `--ac-radius-panel`）
  - `lg`: `16px`（弹窗、聊天大面板、上传拖拽区 `--ac-radius-dialog`）
  - `xl`: `24px`（宣传主视觉容器）
  - `pill`: `9999px`（按钮、输入框、滑块、开关、进度条、步进器、分段器 `--ac-radius-control`）
- **微倾角**（`--ac-tilt-*`，仅用于贴纸/拟声词装饰，禁止强加于长表单阅读区）：
  - `none`: `0deg` / `subtle`: `-1deg` / `subtle-pos`: `1deg` / `sfx`: `-6deg`

---

## 4. 硬阴影与 60fps 按压物理

- **偏移阶梯**（零模糊、零扩散，纯实色偏移）：
  - `none`: `0px`
  - `sm`: `2px`（徽标、小气泡、复选框、键盘圆键）
  - `offset` / `md`: `3px`（默认按钮、输入框、卡片 — 精确对齐参考视频）
  - `lg`: `4px`（弹窗、悬浮气泡、下拉浮层）
  - `xl`: `6px`（爆裂主面板、海报卡片）
- **合成层按压规约（ADR-0002）**：
  - 静态硬阴影：`box-shadow: var(--ac-shadow-hard-offset) var(--ac-shadow-hard-offset) 0 0 var(--ac-color-shadow);`
  - **禁止对 `box-shadow` 做连续 `transition` 动画**！按压/悬停交互通过 `transform: translate(dx, dy)` 实现合成层物理下压：
    - Hover（仅包在 `@media (hover: hover) and (pointer: fine)` 内）：轻微抬升 `translate(-1px, -1px)` 或切换底色；
    - Active/Press：按下贴合 `translate(2px, 2px)`（配合 `--ac-motion-duration-press: 80ms`）；
  - 控件本体始终保留真实 `border`，确保 `@media (forced-colors: active)` 高对比度模式下轮廓清晰可见。
  - 容器默认 `overflow: visible`，防止硬偏移阴影、气泡尾巴与微倾角被裁切。

---

## 5. 网点、集中线与条纹纹理

- **网点（Halftone）**：
  - 密度：`sm: 6px`（默认面板角网点）、`md: 8px`、`lg: 10px`（海报装饰）
  - 点径：`sm: 1.1px`、`md: 1.5px`、`lg: 2px`
  - 经典角落渐隐写法：在伪元素上铺 `radial-gradient(var(--ac-color-halftone) var(--ac-halftone-dot-md), transparent calc(var(--ac-halftone-dot-md) + 0.5px))`，再用 `mask-image: radial-gradient(circle at 100% 100%, black 0%, transparent 65%)` 渐隐；**文字区域必须落在无网点纯色底板上**。
- **集中线/速度线（Speed Lines）**：纯 CSS `repeating-conic-gradient` 实现，单次动作触发，**严禁 idle 高频闪烁（WCAG 2.3.1：< 3Hz）**。
- **能量斜纹（Combo Stripes）**：参考视频连击槽采用 `repeating-linear-gradient(-45deg, ...)`，用于 `AcProgress` 的 `striped` / `impact` 态。
- **打印降级**：`@media print` 下弱化/隐藏大面积网点与高耗墨重阴影。

---

## 6. 排版与字体 Fallback（零捆绑大型 CJK 字体）

| 用途           | 令牌                       | 字体栈                                                                                                                                            |
| :------------- | :------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------ |
| 正文与 UI 控件 | `--ac-font-family-sans`    | `"Inter", "HarmonyOS Sans SC", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei UI", "Noto Sans CJK SC", system-ui, -apple-system, sans-serif` |
| 冲击标题与 SFX | `--ac-font-family-display` | `"Archivo Black", "HarmonyOS Sans SC", "PingFang SC", "Microsoft YaHei UI", "Noto Sans CJK SC", system-ui, sans-serif`                            |
| 计时器/数值    | `--ac-font-family-mono`    | `"JetBrains Mono", "Cascadia Code", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`（配合 `font-variant-numeric: tabular-nums`）        |

- 字阶：`xs 12px` / `sm 14px` / `md 16px` / `lg 18px` / `xl 22px` / `2xl 28px` / `sfx 36px`
- 字重：`regular 400` / `medium 500` / `semibold 600` / `bold 700`（按钮/强调）/ `black 900`（拟声词）
- 行高：`tight 1.15` / `snug 1.3` / `normal 1.5` / `relaxed 1.65`
- 核心 npm 包**严禁捆绑大型中文字体文件**；文档指南推荐按需子集化（如 `cn-font-split` / `fonttools`）。

---

## 7. 动效曲线与降级策略

> **进阶状态机与形变规范（v3.0 审查定稿）**：基于原参考视频 30fps（421 帧）逐帧校准并经 4 路审查的多阶段漫画演出（7 态生命周期、可选单帧冲击帧与 WCAG 冷却门禁、烟云交叉拆圈、双色立体碎块、4 套预设性格矩阵、61 组件 A0–A5 原型与 3 节点批量 QA）已归档至 [`docs/MOTION-AND-STATES.md`](./MOTION-AND-STATES.md)（[ADR-0007](./adr/0007-state-machine-motion-and-metamorphosis.md)）。下文基础时长适用于常规微交互；完整 Hero `impact` 演出总长 `1333ms`（可选 `33ms` 冲击帧 → `333ms` 定格 → `~600ms` 射线先收 → `~867ms` 白云滞留结束 → `~120–133ms` 交叉拆圈 → `~1333ms` 退灰 SFX / 灰圈 / 碎块收尾）。

- **时长阶梯**（`--ac-motion-duration-*`）：
  - `instant`: `0ms`
  - `press`: `80ms`（按钮按压/开关拨动）
  - `snappy`: `140ms`（hover 反馈、下拉菜单、标签切换）
  - `pop`: `220ms`（气泡/角标/SFX 弹入）
  - `panel`: `280ms`（弹窗/抽屉开合）
  - `impact`: `420ms`（爆裂主脉冲/短尾射线基准；分层尾迹详见 `MOTION-AND-STATES.md` §4）
- **缓动曲线**（`--ac-motion-easing-*`）：
  - `snappy`: `cubic-bezier(0.2, 0.9, 0.3, 1)`（快进稳刹）
  - `overshoot`: `cubic-bezier(0.34, 1.56, 0.64, 1)`（轻微过冲回弹）
  - `exit`: `cubic-bezier(0.4, 0, 1, 1)`（果断离场）
  - `stepped`: `steps(4, end)`（可选漫画分帧定格感）
- **降级铁律**：`tokens.css` 内置 `[data-ac-motion="reduced"]`、`[data-ac-motion="none"]` 与 `@media (prefers-reduced-motion: reduce)` 自动将时长令牌归零；所有动效必须可中断（快速连点不锁死 UI）。

---

## 8. 组件清单与分期路线图

完整 **60 个组件**（覆盖参考视频全部 24 项控件 + 补齐的通用/无障碍/表单/导航组件 + 9 大复用集群与执行批次）已独立收敛至真相源文件：[`docs/COMPONENTS.md`](./COMPONENTS.md)。

- **已就绪 (P0)**：`AcConfigProvider`、`AcIcon`
- **当前垂直切片 (Batch 1)**：`AcButton` → `AcPanel` → `AcSpeechBubble` → `AcDialog`
- **对齐结论（2026-12-28）**：默认主题锁定 `default`（冷白电青、零黄底）、纯墨黑硬阴影 `#0D0E14`（暗黑模式 `#64748B`）、控件全胶囊 `pill (9999px)` + 卡片/弹窗 `12–16px`。

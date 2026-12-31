# ace-comic-ui 动效状态机、角色性格、61 组件原型与低负担验收规范 (`MOTION-AND-STATES.md`)

> **状态**：v3.0 Reviewed Master Spec — 已完成 4 路专项审查（动效系统架构 / 漫画美术与角色性格 UX / 61 组件盘点与原型归类 / 低负担批量验收 QA），并基于原参考视频（《咚! 爆裂 UI》，`1280×720 / 30fps / 421 帧 / 14.033s`）逐帧校准（±33ms）。**Wave 0–2 已落地：状态机原语（`_internal/comic-fx/`）、FX 令牌、61 组件原型升级、Motion Lab 与文档站 `<AcComicStage>` 均已编码完成，并已通过 typecheck / lint / unit test / verify:repo。**  
> **更新日期**：2026-12-31  
> **关联决策**：[`docs/adr/0007-state-machine-motion-and-metamorphosis.md`](./adr/0007-state-machine-motion-and-metamorphosis.md) · [`docs/DESIGN.md`](./DESIGN.md) · [`docs/COMPONENTS.md`](./COMPONENTS.md) · [`docs/adr/0006-docs-playground-testing-no-storybook.md`](./adr/0006-docs-playground-testing-no-storybook.md)  
> **核心原则**：**参考视频是底线（Floor），不是天花板（Ceiling）**——最差也要跑通原片级层次、烟云拆圈与双色碎块质感；同时在暗黑模式极性、可读性、多语言、密集页面克制感、零 CLS 与低负担验收上明确**超越原片**。默认主题严格保留冷白零黄底/零黄阴影（`DESIGN.md` §2）。

---

## 1. 复盘诊断与审查拦下的既有硬坑

### 1.1 为什么之前显得“生硬”？

1. **布尔开关 vs. 可中断生命周期**：`AcImpactBurst` 只是 `640ms` 定时开关，缺“可选冲击帧 → 定格 → 射线先收 → 白云滞留 → 拆圈交叉淡化 → 退灰与碎块收尾”的分层节奏。
2. **同步消失 vs. 错峰衰减**：旧实现全部子层在 `520–600ms` 同时淡出，缺少物理惯性与留白呼吸。
3. **整体透明 vs. 形态拆解（Metamorphosis）**：烟云旧实现是单路径变淡，而不是“实心合并白云 → 5–6 个独立重叠半透明灰圈 → 飘淡”。
4. **对称剪贴画 vs. 手绘立体原语**：旧射线对称 12 角锯齿、碎块单色平涂、按钮仅零星小三角。
5. **缺能量反差与角色层级**：所有控件同一种音量叫喊，既缺“极静衬极爆”，也缺真实业务界面的克制预算。

### 1.2 源码与构建层已实锤 Bug / 阻断清单（Wave 0/1 必清）

| 类别                | 实锤位置                                                                                                                   | 问题与影响                                                                                                                                                                                                                                                             | 修复要求                                                                                                                                                                         |
| :------------------ | :------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **构建阻断**        | `packages/components/scripts/build-css.mjs:12` + `apps/playground/vite.config.ts:19` + `scripts/check-repo.ts:132`         | **两处均跳过 `_internal/`**，且 `build-css.mjs` 独立编译各 `dist/<slug>/style.css`，同时禁止 TS 直接 `import '*.css'`；Phase 2 `packages/registry`（当前占位）届时也需同步重写 `_internal/comic-fx`                                                                    | 更新 `build-css.mjs`（同时并入 `dist/style.css` 及依赖该原语的 `dist/<slug>/style.css`）与 `apps/playground/vite.config.ts`；在 Phase 2 registry 管道中纳入 `_internal/comic-fx` |
| **DAG 锁定**        | `scripts/check-repo.ts:11-21`                                                                                              | `@ace-comic/motion` 无 `vue` 依赖，`@ace-comic/hooks` 禁止依赖 `motion`                                                                                                                                                                                                | 纯 TS 时序/冷却守卫留 `@ace-comic/motion`；Vue 组合函数 `useMotionPhase`/`useEnergyTier`/`useMicroFx` 放 `packages/components/src/_internal/comic-fx/`（**零 DAG 变更**）        |
| **令牌暗坑**        | `base.tokens.json:63-74`、`build.mjs:157-176`                                                                              | 缺 `inkAlpha.22`；`chalkAlpha.64` 实为**黑色** `rgba(5,6,8,0.64)`（`dark.tokens.json` 的 `overlay` 依赖它，必须保留防破坏性变更！）；`reducedMotionBlock` 硬编码仅归零 5 个旧时长令牌 _(勘误：3 套预设已在 `build.mjs:81-151` 配有 `darkOverrides`，不会顶掉暗黑基底)_ | 拆出语义 FX 极性令牌（见 §6）；保留 `chalkAlpha.64` 并新增真粉白 `chalkLightAlpha`；动态生成全部 `ac.motion.duration.*` 归零规则；自动校验 `motion` 包与 `tokens.json` 同步      |
| **动态降级失效**    | 全量 60 组件 CSS                                                                                                           | **0 / 60** 个组件 CSS 匹配 `[data-ac-motion="reduced"                                                                                                                                                                                                                  | "none"]`；**11** 个组件含硬编码 `ms`/`s`绕过`--ac-motion-duration-*`；仅 2 个调用 `useReducedMotion()`                                                                           | 全局生成 `[data-ac-motion="reduced" | "none"]` 禁用规则 + 全量时长令牌化 |
| **遮挡与裁切**      | `button.css:180` vs `198`；`knob`/`spinner`/`result`/`countdown`/`slide-confirm`/`accordion`                               | **`AcButton` 爆裂层 `z:2` 盖住按钮文案 `z:1`**；6 个容器本体 `overflow: hidden` 会吞掉外溢云朵/星爆/SFX                                                                                                                                                                | 强制 **4 层 Z 轴规范**（§5.1）；拆为“外层 `overflow: visible` FX 舞台 + 内层裁剪圆环/轨道”                                                                                       |
| **碎块边框 Bug**    | `impact-burst.css:114-121`                                                                                                 | `border: 2px solid` + `clip-path: polygon(...)` 把斜边黑描边直接裁没                                                                                                                                                                                                   | 全面禁用 CSS `clip-path + border`，改用双色 `<svg><polygon>`                                                                                                                     |
| **布局/重绘动画**   | `accordion.css` (`block-size`)、`slide-confirm.css` (`inline-size`)、`progress.css`/`skeleton.css` (`background-position`) | 触发回流/持续重绘，违反合成层优先原则                                                                                                                                                                                                                                  | 分别迁移为 `grid-template-rows: 0fr↔1fr`、`transform: scaleX()`、伪元素 `translateX()`                                                                                           |
| **交互/RTL/本地化** | `knob.vue:101`、`command.css:109`、`badge.css:89-98`、`dialog`/`alert-dialog`/`lightbox`/`command` + 9 个 `.vue`           | `Knob` 无条件劫持页面滚轮；`command` `:hover` 未包 `@media (hover: hover)`；`badge` 与居中浮层硬编码 `translate(-50% / 35%)` 在 RTL 下偏移；9 个组件硬编码中文文案                                                                                                     | `wheel?: boolean = false`；补齐 media guard 与逻辑偏移 var；扩展 `AcLocaleMessages` 与 `sfx` 字典                                                                                |

---

## 2. 统一角色与性格系统（“角色思维”：超越演示视频）

把 61 个组件当成一套**漫画剧组**而非贴纸抽屉：80% 的安静群演衬托出主角一拳的分量，避免真实业务页面沦为“24 个控件同时尖叫”的游乐场。

### 2.1 五级情绪能量预算（Energy Tiers & Concurrency Caps）

| 等级            | 角色定位                     | 默认时长 / FX 栈                                                                             | 适用场景                                                                                                              | 严禁使用场景                                      | 并发密度预算                                        |
| :-------------- | :--------------------------- | :------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------ | :-------------------------------------------------- |
| **`quiet`**     | 背景群演（纸与墨）           | `0–80ms`；纯边框/底色，零彩影零特效                                                          | 表格、表单标签、次要筛选、元信息、幽灵/链接按钮、禁用态                                                               | 星爆、烟云、碎块、闪帧、SFX、微倾                 | 无上限（占真实页面 **70–85%**）                     |
| **`snappy`**    | 利落配角（日常骨架）         | `80–140ms`；press 贴合硬阴影、`2px` 墨线                                                     | 常规按钮/卡片/输入/复选/开关/标签页/下拉/步进器                                                                       | 烟云、星爆、闪帧、多字 SFX                        | 高（日常控件默认档）                                |
| **`accent`**    | 性格配角（轻量反馈）         | `350–700ms`；0–1 迷你云、2–3 小碎屑、`--sm` SFX                                              | 点赞、满星、滑块极值、PIN 完成、角标递增、声纹、新气泡                                                                | 闪帧、全局集中线、`xl` 星爆、常驻闪烁             | 同屏并发 **≤ 2–3 个**                               |
| **`hero`**      | 主角必杀（高光时刻）         | `930–1333ms` 完整状态机；三层非对称星爆、双层拆圈云、双色碎块、退灰 SFX                      | `AcButton burst`、`AcSpinner→AcResult`、`AcKnob MAX`、`AcCard` 撕裂、`AcSlideConfirm`、`AcCountdown 0:00`、`AcUpload` | 表格行内操作、自动保存、导航链接、hover、按键输入 | 同屏活跃 **≤ 1 个**（新触发将旧的推进 `dissipate`） |
| **`overdrive`** | 觉醒爆发（稀缺高潮，Opt-in） | `hero` + 可选 1 帧 `ImpactFrame`（`33–50ms`）+ 低透明径向速度线（`≤0.16`）+ 锚点 `±2px` 后坐 | 抽卡 SSR、连击 MAX、不可逆终极确认、通关大成就                                                                        | 默认态、常规 CRUD、Tooltip、`<body>` 全屏抖动     | **全局单例 + `≥1000ms` 冷却**（硬限 `<3Hz`）        |

### 2.2 四套内置预设“性格矩阵”（仅靠 `--ac-fx-*` 驱动，零分叉组件）

| 预设                             | 角色人设               | 星爆 & 射线                                                   | 云朵 & 碎块                                                          | 网点 & SFX                                                 | 动效手感 & 冲击帧                                           |
| :------------------------------- | :--------------------- | :------------------------------------------------------------ | :------------------------------------------------------------------- | :--------------------------------------------------------- | :---------------------------------------------------------- |
| **`default`** _(Neo Manga)_      | 清爽现代数码工作室主角 | 非对称渐细射线（墨/电光蓝/电青，`scale: 1.0`）                | 圆润非对称白云（有效描边 `3px`）、菱形/梯形双色碎块                  | 渐变缩径**圆点**；`-6deg` 粗体 + 蓝青色阶                  | 利落微过冲 `1.06`；闪帧默认关闭                             |
| **`crimson`** _(Shonen Crimson)_ | 热血少年漫猛攻手       | 更长带锯齿锋芒尖针（`ray-scale: 1.15`，绯红+天青锐边）        | 更厚墨线（`3.6px`）、张力更足的云团与外飞线                          | 偏密圆点；`-9deg` 强倾、允许 `lg`/`xl` 单字 CJK 斜切白刀口 | 更快起爆 + 更强过冲 `1.12`；单帧黑白/红边闪帧               |
| **`cyber`** _(Cyber Pop)_        | 冷静战术机甲 HUD       | 极细电青切线与准星射线（`#06B6D4` + `#0B1020`），尖针更锐更少 | **多边形棱角蒸气云（`geometry: angular`）**、三棱镜玻璃碎块          | **方阵像素网点**；`0° / -3°` HUD 括号 SFX + 等宽数字       | 机械干脆急刹 `cubic-bezier(0.12,1,0.22,1)`；冷青反相闪帧    |
| **`mono`** _(G-Pen Mono)_        | 纯粹 G 笔原稿大师      | 纯黑白羽毛渐细墨线（`#0A0A0A`，零彩印）                       | **网点/斜线阴影新月云**（`puff-pattern: hatch`）、`1.5px` 细钢笔圈体 | 经典对角原稿网点；`-4deg` 纯黑白纸面反白                   | **有限动画分帧感**（`steps(4,end)` 退场）；正统黑白贝塔闪帧 |

_(注：`crimson`、`cyber`、`mono` 已在 `packages/tokens/scripts/build.mjs` 中提供 `[data-theme="dark"][data-ac-preset="..."]` 暗黑覆写；只需为新增 `--ac-fx-*` 性格钩子补充对应值即可。)_

---

## 3. 30fps 实测核心时间轴（±33ms 校准）

### 3.1 `必杀确认 / 咚!!` Hero Impact Burst（`f181–f221`，`1333ms`）

_(全部对齐 `33.33ms` 整数倍；无帧边界歧义)_

| 帧号            | 相对时间                             | 画面状态                                                                                                                                                   | 关键技术实现                            |
| :-------------- | :----------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------- |
| `f179–f180`     | `-67 ~ -33ms`                        | 静息胶囊按钮 + 预蓄力（`pointerdown` 微压 `scaleX(1.04) scaleY(0.92)`）                                                                                    | `transform` 合成层                      |
| **`f181`**      | **`0ms`（1 帧 / `33ms`）**           | **可选 `ImpactFrame`**（默认 **`false`**，仅 `opt-in` + 显式用户点击开启）：亮模式黑底 `#050608` 高对比线框反色；暗模式受控粉白/板岩反色                   | `data-impact-flash` + 单调 `rAF` 帧门禁 |
| `f182–f192`     | `33–367ms`（定格 `333ms`）           | 三层非对称星爆满不透明定格；阴影 **0ms 离散瞬切**绯红；纯白实心合并云（Layer A）紧贴底角；`咚!!` 纯墨                                                      | 零 `box-shadow` 过渡                    |
| `f193–f199`     | `367–600ms`（收回 `233ms`）          | 星爆射线按 `stepped-retract`（6 帧阶梯感）率先收零；阴影瞬切回默认；**白云仍 100% 实心纯白**                                                               | 错峰时间轴核心                          |
| `f200–f207`     | `600–867ms`（滞留 `267ms`）          | 射线消失；实心白云微外移并单独滞留；双色碎块受重力抛物线外翻                                                                                               | 双层嵌套 X/Y `transform`                |
| **`f208–f211`** | **`867–1000ms`（交叉 `120–133ms`）** | **云朵拆圈形变**：错开淡入淡出曲线（**Layer B 前 70% 拉升 `0→1`，Layer A 后 80% 回落 `1→0`**，消除中段 `0.75` 透明凹坑！），显现 5–6 个独立重叠半透明圈    | 零 SVG `<filter>`                       |
| `f212–f221`     | `1000–1333ms`（尾迹 `333ms`）        | **`KineticSFX` 两段退灰**（通过预绘灰炭孪生层 `opacity` 交叉，**禁用 `color` 过渡重绘 11 层 `text-shadow`**！辅色与阴影同步淡化）+ 灰圈飘淡 + 末批碎块退场 | 纯 `opacity` + `transform`              |

### 3.2 其他三段核心转场实测与 UX 强化

- **`AcSpinner → AcResult`（`f265–f293`，`933ms`）**：**严禁卸载重建圆环容器**（禁用 `:key="seq"` 挂在容器本体，仅挂在临时 FX 舞台层！）；`100–133ms` 原地切 `✓` + 集中线 + 碎块 + 外飞短划线 → `200–400ms` 三层星爆（墨/衬色/电青）→ `~633ms` 射线收零 → `933ms` `完成!!` 收尾。**超越原片**：`已完成` 固定于安全核心外或 `z:4`，永不被尖刺劈裂。
- **`AcCard` 撕裂 `咔嚓!!`（`f240–f256`，核心 `633ms`）**：`f241` 瞬裂为锯齿两半（`-12°/+12°`，置于 `z:20; pointer-events: none`）+ 闪电裂痕线（`~267ms` 消失）+ 碎块。**超越原片（CLS=0 + 可撤销）**：原位圆角虚线幽灵槽**锁定原始宽高**，内置 `aria-live="polite"` 播报与 **`撤销 (Undo)` 按钮**（或联动 `AcToast` `4–6s`），超时确认后再以 **`grid-template-rows: 1fr → 0fr`** 平滑折叠（减动效模式下跳过飞片直达幽灵撤销槽）。
- **`AcKnob` `quiet → active → max`（`f86–f161`）**：低值极轻提示先淡出 → 旋转扫掠沿弧逐字盖章放大（`轰→轰→轰`）→ 达 `MAX` 瞬切绯红阴影 + `#5 轰!!` + 双侧 `CloudPuff`（约 `+667ms` 拆圈消散）+ 碎块。**超越原片**：标签与数值锁在 `z:4` 不被烟云遮盖；**`onWheel` 改由 `wheel?: boolean = false` 显式开启**，防止滚动页面误调音量。

---

## 4. 统一 7 态生命周期状态机（5 大核心阶段 + 2 终态）

明确术语避免歧义：**5 个核心演进阶段**（`idle` → `active` → `impact` → `hold` → `dissipate`）+ **2 个终态**（`settled` | `dismissed`），暴露 `data-motion-phase` 与细分 `subStage`（`idle | flash | peak | rays-out | cloud-hold | morph | tail | done`）：

```mermaid
stateDiagram-v2
  [*] --> idle
  idle --> active: pointerdown / drag / loading
  idle --> impact: instant click / submit
  active --> impact: threshold-max / complete
  active --> idle: cancel / below threshold
  active --> settled: reduced-motion fast path
  impact --> hold: 0ms (flash off) or 33-50ms (flash on)
  hold --> dissipate: rays retract + solid cloud hold complete
  dissipate --> settled: cloud morph + SFX fade + debris end
  dissipate --> dismissed: destructive exit complete
  settled --> idle: ready / reset
  settled --> impact: direct re-trigger
  dismissed --> idle: undo restore
  impact --> impact: rapid re-trigger (seq++ & reset)
  hold --> impact: rapid re-trigger (cancel & snap)
  dissipate --> impact: rapid re-trigger (cancel tail)
```

### 状态机工程铁律（杜绝抖动与泄漏）

1. **单调时钟驱动**：禁止串联多个抖动的 `setTimeout`；使用单一 **`performance.now()` 锚点** + `visibilitychange` 后台切回即刻对齐至 `settled`，仅在 1 帧闪帧门禁中使用帧计数 `rAF`。
2. **重入与生命周期安全**：回调内部检查 `if (runSeq !== seq.value) return`；同时绑定 `onScopeDispose` + `onDeactivated`（兼容 `<KeepAlive>`）+ `watch([disabled, reduced])` 中止在途演出。
3. **业务与演出解耦**：`v-model`、`checked`、`confirmed`、`open` 立即更新；`:key="seq"` **仅允许挂在瞬态 FX 舞台节点**，严禁挂在 `AcButton` / `AcKnob` / `HalftoneVessel` 持久容器上。
4. **混合驱动方案**：`useMotionPhase` 管离散阶段与 `data-motion-phase`（驱动阴影瞬切、幽灵槽切换）；瞬态 FX 子层全部跑在统一归一化 CSS `@keyframes`（零主线程漂移、天然支持减动效）；仅在 Playground **Motion Lab** 帧滑块拖动时调用 `getAnimations()` 进行 `pause() + currentTime = t` 精确冻帧。
5. **Vue 3.5+ `<Transition>`**：根元素听不到深层 `1333ms` 尾迹 `animationend`，包裹组件必须显式传 `:duration="{ enter, leave }"` 或通过 `isFxVisible` 控制舞台卸载。
6. **WCAG 2.3.1 闪帧硬门禁**：实测 `320×180` 爆裂面积（`57,600px²`）已超过 `10°` 视野 25%（`~21,824px²`），因此 `ImpactFrame` 锁定：**① 默认 `false`（opt-in）**；**② 仅允许 `userInitiated: true && !event.repeat`**（禁止 `Countdown`/`Spinner→Result`/`Progress`/`Toast` 等被动/异步触发）；**③ 经 `WeakMap<Document, number[]>` 全局单例冷却**（默认 `≥1000ms`，调用方只允许拉长、不得低于 `500ms` 硬下限；防 SSR 跨请求污染）；**④ `<AcConfigProvider :impact-flash="false">` 独立总开关**；**⑤ 闪帧底色保持中性黑白/板岩，禁大面积饱和红闪**；**⑥ 减动效 / 高对比度 / 打印强制关闭**。

---

## 5. 共享零滤镜视觉原语规范与 4 层 Z 轴标准

### 5.1 强制 4 层 Z 轴与防溢出策略

- `z: 0`（背景 FX 层）：速度线、三层星爆、扩散圆环。
- `z: 2`（主体安全层）：实心控件本体、核心圆盘与主文案（**100% 清晰无遮挡**；修复 `button.css` 旧 bug）。
- `z: 3`（前景边缘层）：最多 1–2 朵贴底角烟云 / 1–2 枚小碎块边缘掠过（严格避开文本安全框）。
- `z: 4`（贴纸与标签层）：`KineticSFX`（默认 `sfxPlacement: 'top-end'` 对角贴纸位，支持 `top` / `top-start` / `auto`）与锚点副标题/数值。
- **防裁切与移动端**：提供可选 **`AcFxLayer`（`Teleport` + `useZIndex` 锚定浮层）** 应对表格/弹窗/滚动容器内的 `hero` 爆裂；`@media (max-width: 640px)` 下将横向飞溅半径收敛至 `≤52px`；接入文档推荐应用外壳用 **`overflow-x: clip`** 替代 `overflow: hidden`。

### 5.2 七大共享原语契约（位于 `packages/components/src/_internal/comic-fx/`）

| 原语                 | 关键几何与物理锁定（防偷工减料）                                                                                                                                                                                                                                                                                                                                                                                                                               |
| :------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`CloudPuff`**      | 左右**非对称** 5–6 圆组（高拱偏爆裂外侧 + 1 颗分离卫星小泡，禁平底气象云图标！）；**扩展 `viewBox="0 0 96 68"`** 防圈体 `1.2×` 扩散裁切；`<g data-layer="outline">`（**双倍描边 `stroke-width="6"`**，被白芯覆盖内半后呈锐利 `3px` 外轮廓）→ `<g data-layer="core">` → `<g data-layer="dissipate">`（差速外偏 `6–14%`、缩放 `1.08–1.22`、alpha `0.14–0.22`，顺滑缩放笔宽并测 WebKit `transform-box: fill-box`）；坐标以 TS 元组共享，**零 `<defs>` ID 冲突**。 |
| **`CelDebris`**      | **禁用 CSS `clip-path + border`**！统一用 SVG 双面多边形（3 种轮廓：细片/三角/梯形）；**全局统一左上光向量**（暗面占 35–45%，匹配右下硬阴影方向）；左逆时针 `-180°..-320°`、右顺时针 `+160°..+300°` 反向旋转；双层嵌套 `transform` 实现 X 减速滑行 + Y 抛物线重力坠落；使用**确定性 SSR 安全伪随机种子 `seed`**（禁 `Math.random()`）。                                                                                                                        |
| **`Starburst`**      | 预计算**非对称长短交错尖针**（分别提供 `pill` 与 `circle` 独立长宽比几何，禁单图拉伸！）；`even-odd`/遮罩镂空中心避让控件；4–6 条游离飞线位于尖针包络外；支持 `safeCoreRatio` 保底中心安全半径。                                                                                                                                                                                                                                                               |
| **`ImpactFrame`**    | 可选单帧 `33–50ms` 中性高对比闪帧；默认 `scope="local"`，仅 `userInitiated && !repeat` 且通过 `tryAcquireImpactFlash(doc)` 冷却门禁方可激活；暗黑模式用受控粉白/板岩线框，禁刺眼纯白闪。                                                                                                                                                                                                                                                                       |
| **`KineticSFX`**     | **`lg`/`xl` 升级 12 向圆环或 SVG `paint-order="stroke fill"`**（消除 `22.5°` 锯齿凹口）；斜切白刀口限宽 `1.5–2.5px`（`≤5%` 字高），**禁用在 `--sm`、笔画极密的中文（`轰`/`嚓`）与拉丁多字母词（`BOOM`）上**；两段退灰用**预绘灰炭孪生层 `opacity` 交叉**并同步弱化衬色阴影；统一倾角令牌；支持 `pop / echo / arc-stamp / orbit` 模式与 **Latin 排版补偿**（`scale 0.82×`, `tracking -0.03em`）。                                                               |
| **`HalftoneVessel`** | 共享圆形容器（`Spinner`/`Result`/`Knob` 复用）：外层 `overflow: visible` FX 舞台包内层 `overflow: hidden` 圆形本体；**真·SVG 45° 错落对角缩径点阵**（边缘 `r: 2.6px` → 中心渐缩至 `0.5px`），**禁止**再用等大圆点 `mask-image` 冒充！                                                                                                                                                                                                                          |
| **`TearSplit`**      | 卡片/列表项锯齿裂开双半（`-12°/+12°`）+ 闪电裂痕线 + `CLS = 0` 锁定尺寸虚线幽灵槽 + `aria-live` 撤销动作 + `grid-template-rows: 1fr → 0fr` 折叠。                                                                                                                                                                                                                                                                                                              |

### 5.3 多语言 SFX 字典与“零自动乱弹”原则

- **默认静默**：交互组件 `sfx` 默认为 `undefined`，只有显式传入文案或设 `sfx="auto"` 时才触发拟声词。
- **扩展 `AcLocaleMessages.sfx`（`zh-CN` & `en-US`）**：覆盖 `impact / tear / complete / quiet / rumble / lock / alarm / drop / full / overdrive / whoosh / zip / chime / ring / tick / snap / swish / ping`（例如 `en-US`: `BOOM! / CRACK! / DONE! / shh... / RUMBLE / LOCKED / RING! / SLAM! / MAX! / ...`）。
- **无障碍国际化**：`AcSpinner` 默认改为**无语言障碍的渐细轨道速度弧/箭头**，环绕字 `转` / `SPIN` 改为显式 `orbitText` 可选；`AcKnob` 静息提示默认 `···`（开启 `sfx="auto"` 才取本地化 `quiet`）。

---

## 6. 新增令牌规范（`packages/tokens`）

1. **语义 FX 极性令牌**（`light.tokens.json` & `dark.tokens.json` 成对定义，解决暗黑反转翻车）：
   - `--ac-color-fx-puff-core` / `--ac-color-fx-puff-fill` / `--ac-color-fx-puff-stroke` / `--ac-color-fx-puff-rim`（暗黑模式下加 `1–1.5px` 细粉白外晕防沉入 `#0F1117`）
   - `--ac-color-fx-debris-lit` / `--ac-color-fx-debris-shade` / `--ac-color-fx-debris-stroke`
   - `--ac-color-fx-flash-bg` / `--ac-color-fx-flash-ink` / `--ac-color-fx-flash-stroke`
   - `--ac-color-fx-sfx-fade`（暗黑模式需拉低至 `#94A3B8`/`#64748B`，否则 `#C6CFDE` 几乎看不出退灰）
2. **修复原始透明度令牌**：补齐 `inkAlpha.22`；保留现有 `chalkAlpha.64`（`dark.tokens.json` 的 `overlay` 依赖它，避免破坏性变更），新增真正基于 `#F4F6FA` 的 `chalkLightAlpha.{14,16,22,56}`。
3. **新增缓动令牌**：`gravity`（`cubic-bezier(0.55,0,1,0.45)`）、`coast`（`cubic-bezier(0.16,1,0.3,1)`）、`anticipate`（`cubic-bezier(0.36,0,0.66,-0.56)`）、`stepped-retract`（`steps(6,end)`）。
4. **新增分层时长令牌**（并在 `build.mjs` 动态生成全量减动效归零块 + 与 `packages/motion` 自动校验一致）：
   - `ambient: 1350ms`、`loop: 900ms`、`feedback: 560ms`、`frame: 33ms`、`burst-hold: 333ms`、`ray-retract: 233ms`、`cloud-hold: 267ms`、`cloud-morph: 120ms`、`tail: 333ms`、`hero-burst: 1333ms`、`result-burst: 933ms`、`tear: 633ms`。
5. **预设性格钩子**：`--ac-fx-geometry`、`--ac-fx-ray-scale`、`--ac-fx-puff-stroke-width`、`--ac-fx-puff-pattern`、`--ac-fx-sfx-tilt`、`--ac-fx-easing-snap`、`--ac-fx-slash-enabled`、`--ac-fx-debris-shape`。

---

## 7. 全量 61 组件动效原型归类（零遗漏）

> 已核对硬盘全部目录：**60 个** `packages/components/src/<name>/`（排除 `_internal`）+ **1 个** `packages/icons`（`AcIcon`）= **61 / 61**。每个组件**仅归属 1 个主原型**，通过 **6 套共享引擎**整批升级，告别逐个手搓。

| 原型                  |  数量  | 性格与默认时长                                 | 共享引擎 / CSS 契约                                                                             | 成员清单（合计 61）                                                                                                                                                                                                                                                                                 |
| :-------------------- | :----: | :--------------------------------------------- | :---------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A0 骨架与静息**     | **16** | 稳重墨框、`instant`；仅骨架屏微光（`ambient`） | `@layer` + `[data-ac-motion]` + PRM/`forced-colors` + `translateX` shimmer（修 `skeleton`）     | `AcConfigProvider`, `AcIcon`, `AcDivider`, `AcPanel`, `AcHalftone`, `AcSpeedLines`, `AcComicGrid`, `AcStrip`, `AcForm`, `AcField`, `AcAvatar`, `AcImage`, `AcTable`, `AcList` _(opt-in 撕裂→A5)_, `AcEmpty`, `AcSkeleton`                                                                           |
| **A1 触感微按**       | **10** | 干脆按压回弹、`80ms` press / `140ms` focus     | `.ac-tactile` CSS mixin（hover media guard + `:active` 贴合阴影）                               | `AcButton` _(opt-in `burst`→A5)_, `AcInput`, `AcTextarea`, `AcTag` _(opt-in 退场)_, `AcBreadcrumb`, `AcPagination`, `AcAlert` _(opt-in→A3)_, `AcSticker`, `AcNumberInput` _(opt-in `sfx` `嗒!`)_, `AcCard` _(opt-in `removable` 撕裂→A5)_                                                           |
| **A2 状态翻转与选择** | **11** | 墨章弹印、`140–220ms` `overshoot`              | State-Flip mixin（RTL 安全变量，修 `badge`）+ `useMicroFx()`（`450–700ms` 轻反馈）              | `AcCheckbox`, `AcRadioGroup`, `AcSwitch`, `AcSegmented`, `AcTabs`, `AcSteps`, `AcRating` _(opt-in `闪耀★`)_, `AcLikeButton` _(opt-in `咚咚♥`)_, `AcBadge` _(opt-in 阶梯 `叮铃`)_, `AcPinInput` _(opt-in `叮咚!!`)_, `AcKeypad` _(opt-in `叮咚!!`)_                                                  |
| **A3 空间浮层与展开** | **13** | 切镜入场 `220–280ms` / 利落退场 `80–140ms`     | Overlay mixin（RTL `--ac-tx` 居中 + 外置 SFX 锚点 + `grid-template-rows` 展开 + `portalAttrs`） | `AcDialog`, `AcAlertDialog`, `AcDrawer`, `AcPopover`, `AcTooltip`, `AcToast`, `AcDropdownMenu` _(opt-in `啪嗒!`)_, `AcSelect` _(opt-in `啪嗒!`)_, `AcCombobox`, `AcCommand` _(修 unguarded `:hover`)_, `AcLightbox`, `AcAccordion` _(修 `block-size`)_, `AcSpeechBubble` _(opt-in `咻──!`)_         |
| **A4 连续与阈值跃迁** | **7**  | 拖拽 `0ms` 跟手；阈值瞬切 + 可选轻反馈/云      | `useEnergyTier` + `useMotionPhase` + `HalftoneVessel` + 外置 `overflow: visible` 舞台           | `AcSlider` _(`呼──!!`/`唰──!`)_, `AcProgress` _(修 `background-position`；`满格!!`/`爆表!!`)_, `AcKnob` _(修 `onWheel`；`轰` 弧 + 云碎块)_, `AcSpinner` _(衔接 `AcResult`)_, `AcCountdown` _(`嘀嘀嘀!!` + 双云)_, `AcVoicePulse` _(`喂喂!!`)_, `AcSlideConfirm` _(修 `inline-size`；`咔锵!!` 退灰)_ |
| **A5 主角爆裂与销毁** | **4**  | 完整 `933–1333ms` 7 态生命周期                 | `useMotionPhase` + 全套 `_internal/comic-fx/` 原语                                              | `AcImpactBurst`, `AcOnomatopoeia`, `AcResult` _(默认克制，`fx="hero"` 开星爆)_, `AcUpload` _(默认克制，`fx="hero"` 开 `咚砸!!` + 双云)_                                                                                                                                                             |

_(备注：统一了此前 `COMPONENTS.md` #16 将 `啪嗒!` 归 `AcSelect` 而本规范归 `AcDropdownMenu` 的差异——二者同属 A3，共享同一个 `snap` / `啪嗒!` 槽位。)_

---

## 8. 最小改动推进波次（Wave Plan）

1. **Wave 0 — 底座引擎与修坑（不动 61 个业务组件外观）**：补齐 §6 令牌 + 动态 `reducedMotionBlock` + 预设 dark 对 + 扩展 `AcLocaleMessages.sfx` + 修复 `build-css.mjs` 编译共享 FX CSS + 在 `@ace-comic/motion` 放纯 TS 时序/冷却守卫并在 `packages/components/src/_internal/comic-fx/` 建齐 7 原语与 `useMotionPhase`/`useEnergyTier`/`useMicroFx` + 建 **Motion Lab** 调试台与自动拼图脚本 + 修 `command.css:109`、`badge.css` RTL、浮层 RTL `--ac-tx`、9 个 `.vue` 硬编码中文。
2. **Wave 1 — 基准样板（7 个组件一次验齐全部 6 大引擎）**：`AcImpactBurst`、`AcOnomatopoeia`、`AcButton`（`burst` + 修 `z-index`）、`AcKnob`（修 `onWheel`）、`AcSpinner` ↔ `AcResult`（共享 `HalftoneVessel`）、`AcCard`（`TearSplit` + 撤销）。**→ 触发人工确认点 Gate 1 & Gate 2。**
3. **Wave 2 — 剩余 A4/A5（6 个）**：`AcProgress`、`AcSlideConfirm`、`AcCountdown`、`AcSlider`、`AcVoicePulse`、`AcUpload`。
4. **Wave 3 — A2 + A3 批量换装（24 个）**：11 个选择翻转组件 + 13 个浮层展开组件（修 `accordion` `block-size`）。
5. **Wave 4 — A1 + A0 全量收口（24 个）**：剩余 8 个触感组件 + 16 个骨架静息组件（修 `skeleton` shimmer + 补齐其余 14 个静态 CSS 的 PRM 守卫；第 15 个 `AcSpeechBubble` 已在 Wave 3 补齐）。**→ 触发人工确认点 Gate 3。**

---

## 9. 低负担批量验收与自动化 QA 工作流（兼容 ADR-0006，零新增依赖）

目标：让你**不用逐个点测 61 个组件**——95% 的问题由自动化门禁拦截，你只在 **3 个节点看 4 张双主题网格拼图（合计约 2.5–3 分钟）**拍板即可。

### 9.1 现有工具盘点（全部已安装，零 Storybook/Histoire）

- `playwright 1.66.1` + 无头 Chromium + `vitest 5.1.2` Browser Mode + `axe-core 4.14.1`（已跑通 `dialog.browser.test.ts`）+ `ffmpeg`（可选导出慢动作 MP4）+ `pnpm verify:repo`。
- **零新依赖拼图**：不用装 `sharp`/`canvas`——直接在 Playwright Chromium 里渲染 HTML/CSS 网格并嵌入截图 base64，`page.screenshot({ fullPage: true })` 输出高清 `.qa-sheets/<batch>.png`（本地 `.gitignore`，绝不入库），中文标签锐利无字体报错。

### 9.2 一屏 **Motion Lab** 调试台（`apps/playground` `#lab` 哈希切页）

- 顶部常驻控制栏：`Slow-Mo (1x / 0.25x / 0.1x)`、`Freeze 帧滑块 (0–1400ms)`（快捷跳转 `0 / 33 / 220 / 580 / 920 / 1120 / 1400ms`，同步 `useMotionPhase` 时钟 + `getAnimations()` 精确暂停冻帧）、`Play All`、`Light / Dark`、`Preset (4 套)`、`Locale (zh-CN / en-US)`、`Motion (full / reduced / none)`、`Dense-App Stress Test`（同屏 10 控件压力测试，抓拥挤/遮挡/溢出）。
- 支持 URL query 直达（如 `?tab=lab&theme=dark&locale=en-US&view=dense`），方便自动化脚本零点击截帧。

### 9.3 自动化静态 + 浏览器门禁（免人工肉眼）

- **扩展 `scripts/check-repo.ts`**：① `@keyframes` 内禁 `box-shadow`；② 含动画 CSS 必含 `prefers-reduced-motion` 与 `forced-colors`；③ 禁 `feTurbulence`/`feDisplacementMap`/`feGaussianBlur`/`backdrop-filter`；④ 断言存在 `[data-ac-motion="reduced"|"none"]` 全局归零规则；⑤ 定时器必有卸载清理（或交 `useMotionPhase`）；⑥ 扫描非 demo/test 源码内未本地化 CJK 字符串；⑦ 校验 `packages/motion` 与 `tokens.json` 同步。
- **扩展 `*.browser.test.ts`（Vitest Browser Mode + Playwright）**：① 卸载后零定时器泄漏与零控制台警告；② 40ms 间隔 **10 连击**可中断性（业务状态即时更新、无叠层幽灵 DOM、最终归位）；③ 峰值 `t=220ms` 主文案边界框无遮挡 + `axe-core` Light/Dark 零 serious/critical；④ `forcedColors: 'active'` 边框可见且 VFX 隐藏；⑤ OS 减动效与 `<AcConfigProvider motion="reduced"|"none">` 下零活跃动画与闪帧；⑥ `0..1400ms` 全程及 Dense 视图（`1280px` / `768px`）零横向溢出；⑦ `locale="en-US"` 触发后 DOM/aria 零中文泄漏。

### 9.4 全量 61 组件仅需 **3 次人工确认（合计 ~2.5–3 分钟）**

| 节点                       | 时机                                                           | 你看到什么                                                                                  |    耗时     | 拍板问题（10 项底线清单核对）                                                                         |
| :------------------------- | :------------------------------------------------------------- | :------------------------------------------------------------------------------------------ | :---------: | :---------------------------------------------------------------------------------------------------- |
| **Gate 1：底线原语锁定**   | Wave 1 `P0` 完成（`ImpactBurst`/`Onomatopoeia`）               | **`batch-1-core.png`**（Light + Dark × 7 关键帧 + 可选 0.25x 短片）                         |  **~60s**   | 冲击帧、射线先收、白云滞留拆圈、双色碎块、退灰 SFX 在亮/暗双模式是否达到参考底线？通过即冻结 7 原语。 |
| **Gate 2：签名原型锁定**   | Wave 1 `P1/P2` 完成（`Button`/`Knob`/`Spinner↔Result`/`Card`） | **`batch-2-containers.png`**（Light + Dark × 7 关键帧）                                     |  **~45s**   | 按钮文案零遮挡、圆环连续变身、旋钮渐进字弧、卡片撕裂撤销是否清爽明确？通过即批量铺开。                |
| **Gate 3：全库与密度验收** | Wave 2–4 全量 61 组件收口                                      | **`batch-3-feedback.png` + `batch-4-dense.png`**（含 10 控件密集页 + `en-US` + 绿灯门禁条） | **~60–90s** | 真实密集业务场景是否克制耐看、零溢出、零英文态中文泄漏？通过即完成全库升级。                          |

_(每张拼图附自动生成 10 项 Pass/Fail 速查表：错峰衰减 / 云朵拆圈 / 非对称星爆 / 双色碎块 / 两段退灰 / 闪帧克制 / 零黄底 / 亮暗均衡 / 文案无遮挡 / 1400ms 干净归位。)_

---

## 10. 沉浸式漫画世界：`mood="comic"`、`<AcComicStage>` 与文档站承载（[ADR-0008](./adr/0008-immersive-comic-stage-and-moods.md)）

为同时兼顾“**整站沉浸式漫画点击爆破氛围**”与“**生产业务应用清爽克制**”：

| 氛围档位                                  | 适用场景                            | 点击反馈策略                                                                                                                                                                                                                                                                                                                        |
| :---------------------------------------- | :---------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`calm`（静谧阅读）**                    | 长文/API 速查/减动效模式            | 零环境点击特效，仅保留基础焦点与 `0–80ms` 状态反馈                                                                                                                                                                                                                                                                                  |
| **`balanced`（清爽标准，库默认）**        | 常规 SaaS / 社区 / 表单后台         | 遵循 §2.1 预算，爆裂与 SFX 均需显式 opt-in                                                                                                                                                                                                                                                                                          |
| **`comic`（沉浸漫画，`apps/docs` 默认）** | 文档站展厅、活动页、游戏/二次元官网 | 根部挂载单一 `<AcComicStage>`（`fixed; inset: 0; pointer-events: none; overflow: hidden` + 有界对象池：≤3 爆裂 / ≤6 微点按）：空白纸面点按→小墨点水花（`320ms`）；按钮/链接→`accent` 轻爆（`480ms`）；Hero/`[data-ac-fx="hero"]`→完整 `1333ms` 抱角拆圈云+360° 碎块+SFX；**`pre`/`code`/`input`/`[data-ac-fx="off"]` 自动静默避让** |

**落地顺序**：待 Wave 1–4 共享原语与核心组件收口后，新增 `<AcComicStage>` 并直接接入 `apps/docs/.vitepress/theme/index.ts`（`AcDocsLayout`），导航栏提供 **`静谧 / 标准 / 沉浸`** 一键切换胶囊，让访客打开文档站第一秒就走进活的漫画世界。

<script setup lang="ts">
import {
  AcBadge,
  AcButton,
  AcCard,
  AcCountdown,
  AcDivider,
  AcImpactBurst,
  AcKnob,
  AcLikeButton,
  AcPanel,
  AcProgress,
  AcResult,
  AcSegmented,
  AcSlideConfirm,
  AcSpeechBubble,
  AcSpinner,
  AcSwitch,
  AcTag,
  AcVoicePulse,
  type AcImpactBurstExpose,
} from '@ace-comic/ui'
import { useRouter, useData, withBase } from 'vitepress'
import {
  computed,
  inject,
  onBeforeUnmount,
  onMounted,
  ref,
  useTemplateRef,
  watch,
  type InjectionKey,
  type Ref,
} from 'vue'

interface PresetOption {
  label: string
  value: string
}

interface FeatureItem {
  title: string
  badge: string
  summary: string
  details: string
}

interface ShowcaseItem {
  slug: string
  name: string
  category: string
  desc: string
  tone: 'default' | 'primary' | 'secondary' | 'impact'
}

const AC_DOCS_PRESET_KEY = Symbol.for('ac-docs-preset') as InjectionKey<Ref<string>>

const router = useRouter()

interface HomeCopy {
  heroAria: string
  heroTag: string
  heroSubtitle: [string, string, string]
  heroSfx: string
  start: string
  browse: string
  previewTitle: string
  presetLabel: string
  presets: PresetOption[]
  presetNames: Record<string, string>
  pulse: string
  on: string
  off: string
  likeAria: string
  progressLabel: string
  knobLabel: string
  bubbleActive: (name: string, level: number) => string
  bubbleStatic: (name: string) => string
  playgroundDivider: string
  playgroundTitle: string
  playgroundDesc: string
  playgroundBadge: string
  comboTitle: string
  comboButton: string
  comboSfx: string
  comboHint: string
  comboStat: (count: number) => string
  resultTitle: string
  resultDoneTitle: string
  resultDoneDesc: string
  resultSfx: string
  spinnerOrbit: string
  spinnerLabel: string
  resultHint: string
  resultReload: string
  resultTrigger: string
  tearTitle: string
  cardSfx: string
  cardTitle: string
  cardSubtitle: string
  cardBody: string
  tearButton: string
  tearHint: string
  tearState: (torn: boolean) => string
  slideTitle: string
  slideLabel: string
  slideConfirmed: string
  slideHint: string
  reset: string
  countdownTitle: string
  countdownHint: string
  voiceTitle: string
  voiceOn: string
  voiceOff: string
  voiceHint: string
  featuresDivider: string
  featuresHeading: string
  features: FeatureItem[]
  showcaseDivider: string
  showcaseTitle: string
  showcaseAll: string
  showcase: Record<string, string>
  footerGuide: string
  footerComponents: string
}

const COPY: Record<'zh' | 'en', HomeCopy> = {
  zh: {
    heroAria: 'ace-comic-ui 介绍',
    heroTag: 'Vue 3.5+ · 60 组件',
    heroSubtitle: [
      '冷白电青漫画风格、可组合、面向 AI 的 Vue 3.5+ 组件库。单源自动生成 API 文档与 ',
      '，纯 CSS ',
      ' 分层令牌，零 Tailwind 锁定。',
    ],
    heroSfx: '出发!!',
    start: '快速开始',
    browse: '浏览组件',
    previewTitle: '实时交互预览',
    presetLabel: '主题预设（同步整站）',
    presets: [
      { label: '默认', value: 'default' },
      { label: '绯红', value: 'crimson' },
      { label: '赛博', value: 'cyber' },
      { label: '单色', value: 'mono' },
    ],
    presetNames: { default: '电光钴蓝', crimson: '绯红冲击', cyber: '赛博青蓝', mono: '冷墨单色' },
    pulse: '能量脉冲',
    on: '开',
    off: '关',
    likeAria: '点赞 ace-comic-ui',
    progressLabel: '蓄能进度',
    knobLabel: '功率',
    bubbleActive: (name, level) =>
      `当前预设：${name}。整站 CSS Token 已实时同步，输出功率 ${level}%。`,
    bubbleStatic: (name) => `已切换至静态预览（${name}），可随时开启能量脉冲查看条纹动效。`,
    playgroundDivider: '打破第四面墙 · 实时漫画游乐场',
    playgroundTitle: '不用翻文档，现在就动手玩',
    playgroundDesc:
      '点击连发星爆、切换蓄力完成态、撕裂卡片并撤销、拖拽滑块、等待 5 秒倒计时引爆或切换语音脉冲。',
    playgroundBadge: '6 个实时原语',
    comboTitle: '无限连发必杀',
    comboButton: '必杀确认',
    comboSfx: '咚!!',
    comboHint: '支持连续点击 · 含 1 帧反色闪光',
    comboStat: (count) => `连击 ${count}`,
    resultTitle: '加载 → 完成爆发',
    resultDoneTitle: '任务完成',
    resultDoneDesc: '星爆、碎片与字效已就绪',
    resultSfx: '完成!!',
    spinnerOrbit: '转',
    spinnerLabel: '蓄力加载中…',
    resultHint: '一键切换加载环与结果爆裂',
    resultReload: '重新加载',
    resultTrigger: '触发完成',
    tearTitle: '锯齿撕裂与撤销',
    cardSfx: '咔嚓!!',
    cardTitle: '夏日相册',
    cardSubtitle: '海边合宿纪念页',
    cardBody: '点击撕毁触发闪电裂纹分裂，幽灵占位随时撤销复原。',
    tearButton: '撕毁',
    tearHint: '零 CLS 虚线占位槽',
    tearState: (torn) => (torn ? '已撕毁' : '完整'),
    slideTitle: '滑动触发确认',
    slideLabel: '滑动触发确认',
    slideConfirmed: '已确认!!',
    slideHint: '向右拖拽或聚焦按回车',
    reset: '重置',
    countdownTitle: '5 秒引爆倒计时',
    countdownHint: '归零触发双云团与嘀嘀嘀字效',
    voiceTitle: '实时语音脉冲',
    voiceOn: '脉冲监听中…（点击静音）',
    voiceOff: '点击开启语音脉冲',
    voiceHint: '双波纹合成层扩散动画',
    featuresDivider: '核心架构',
    featuresHeading: '核心架构',
    features: [
      {
        title: 'Single Source of Truth',
        badge: 'AUTO API',
        summary: '单源真值自动生成',
        details:
          '组件 API 表格、component-manifest.json、web-types.json、llms.txt 与原始 Markdown 端点均由 vue-component-meta 直接从 Vue SFC 类型编译。',
      },
      {
        title: 'Dual-Layer Composable API',
        badge: 'REKA UI',
        summary: '双层组合式架构',
        details:
          '上层提供开箱即用的高阶语义组件，底层暴露扁平化无头组合原语，内部由 Reka UI 驱动完整的键盘导航与无障碍语义。',
      },
      {
        title: 'Zero-Tailwind-Lock Styling',
        badge: '@LAYER',
        summary: '纯 CSS 分层令牌',
        details:
          '基于 W3C DTCG 规范编写设计令牌，经 Style Dictionary 编译为分层 CSS 变量，可选配 Tailwind v4 @theme 桥接，无样式锁定。',
      },
    ],
    showcaseDivider: '精选组件',
    showcaseTitle: '12 个代表组件',
    showcaseAll: '查看全部 60 个组件 →',
    showcase: {
      button: '硬阴影胶囊按钮与点击星爆',
      dialog: '焦点锁定的漫画分镜对话框',
      drawer: '四向滑出的侧边抽屉面板',
      select: '完整键盘支持的高对比选择器',
      slider: '利落粗描边数值滑动条',
      knob: '底部半弧网点旋转刻度盘',
      progress: '条纹蓄能槽与无障碍进度条',
      'impact-burst': '轻量纯 SVG 爆裂放射线框',
      onomatopoeia: '可配置字效与描边倾斜标签',
      'speech-bubble': '支持 RTL 镜像的对白气泡',
      table: '清晰网格分割的数据表格',
      toast: '排队式非阻塞状态通知',
    },
    footerGuide: '指南',
    footerComponents: '组件文档',
  },
  en: {
    heroAria: 'Introduction to ace-comic-ui',
    heroTag: 'Vue 3.5+ · 60 components',
    heroSubtitle: [
      'Cool-white, electric-cyan comic-styled, composable, AI-ready Vue 3.5+ component library. Single-source auto-generated API docs and ',
      ', pure CSS ',
      ' layered tokens, zero Tailwind lock-in.',
    ],
    heroSfx: 'GO!!',
    start: 'Get Started',
    browse: 'Browse Components',
    previewTitle: 'Live interactive preview',
    presetLabel: 'Theme preset (syncs site-wide)',
    presets: [
      { label: 'Default', value: 'default' },
      { label: 'Crimson', value: 'crimson' },
      { label: 'Cyber', value: 'cyber' },
      { label: 'Mono', value: 'mono' },
    ],
    presetNames: {
      default: 'Electric Cobalt',
      crimson: 'Crimson Impact',
      cyber: 'Cyber Cyan',
      mono: 'Cold Ink Mono',
    },
    pulse: 'Energy pulse',
    on: 'On',
    off: 'Off',
    likeAria: 'Like ace-comic-ui',
    progressLabel: 'Charge level',
    knobLabel: 'Power',
    bubbleActive: (name, level) =>
      `Current preset: ${name}. Site-wide CSS tokens synced live at ${level}% power.`,
    bubbleStatic: (name) =>
      `Static preview enabled (${name}). Turn on the energy pulse to see the striped motion.`,
    playgroundDivider: 'Break the fourth wall · Live comic playground',
    playgroundTitle: 'Skip the docs — play with it right now',
    playgroundDesc:
      'Rapid-fire starbursts, toggle loading to done, tear a card and undo, drag the slider, wait out a 5-second countdown, or toggle the voice pulse.',
    playgroundBadge: '6 live primitives',
    comboTitle: 'Rapid-fire finishing move',
    comboButton: 'Confirm strike',
    comboSfx: 'BOOM!!',
    comboHint: 'Click repeatedly · includes a 1-frame inverted flash',
    comboStat: (count) => `Combo ${count}`,
    resultTitle: 'Loading → done burst',
    resultDoneTitle: 'Mission complete',
    resultDoneDesc: 'Starburst, shards, and SFX are ready',
    resultSfx: 'DONE!!',
    spinnerOrbit: 'GO',
    spinnerLabel: 'Charging…',
    resultHint: 'One click swaps the spinner for the result burst',
    resultReload: 'Reload',
    resultTrigger: 'Trigger done',
    tearTitle: 'Sawtooth tear & undo',
    cardSfx: 'RIP!!',
    cardTitle: 'Summer album',
    cardSubtitle: 'Seaside camp memories',
    cardBody:
      'Click tear to split the card along a lightning crack; undo anytime from the ghost slot.',
    tearButton: 'Tear',
    tearHint: 'Zero-CLS dashed ghost slot',
    tearState: (torn) => (torn ? 'Torn' : 'Intact'),
    slideTitle: 'Slide to confirm',
    slideLabel: 'Slide to confirm',
    slideConfirmed: 'Confirmed!!',
    slideHint: 'Drag right, or focus and press Enter',
    reset: 'Reset',
    countdownTitle: '5-second countdown',
    countdownHint: 'Zero triggers twin puff clouds and tick-tick-tick SFX',
    voiceTitle: 'Live voice pulse',
    voiceOn: 'Listening… (click to mute)',
    voiceOff: 'Click to start voice pulse',
    voiceHint: 'Dual ripple layers expanding outward',
    featuresDivider: 'Core architecture',
    featuresHeading: 'Core architecture',
    features: [
      {
        title: 'Single Source of Truth',
        badge: 'AUTO API',
        summary: 'Single-source API generation',
        details:
          'API tables, component-manifest.json, web-types.json, llms.txt and raw Markdown endpoints are all compiled straight from Vue SFC types by vue-component-meta.',
      },
      {
        title: 'Dual-Layer Composable API',
        badge: 'REKA UI',
        summary: 'Dual-layer composable architecture',
        details:
          'High-level semantic components on top, flat headless primitives underneath — Reka UI powers full keyboard navigation and accessibility semantics.',
      },
      {
        title: 'Zero-Tailwind-Lock Styling',
        badge: '@LAYER',
        summary: 'Pure CSS layered tokens',
        details:
          'Design tokens follow the W3C DTCG spec and compile via Style Dictionary into layered CSS custom properties, with optional Tailwind v4 @theme bridging and no style lock-in.',
      },
    ],
    showcaseDivider: 'Featured components',
    showcaseTitle: '12 flagship components',
    showcaseAll: 'Browse all 60 components →',
    showcase: {
      button: 'Hard-shadow capsule buttons with click starbursts',
      dialog: 'Focus-locked comic-panel dialogs',
      drawer: 'Side panels sliding out from all four edges',
      select: 'High-contrast select with full keyboard support',
      slider: 'Crisp thick-outlined numeric slider',
      knob: 'Bottom half-arc halftone rotary dial',
      progress: 'Striped charge meter and accessible progress bar',
      'impact-burst': 'Lightweight pure-SVG burst ray frame',
      onomatopoeia: 'Configurable SFX lettering with stroke and tilt',
      'speech-bubble': 'RTL-mirroring speech bubble',
      table: 'Data table with crisp grid dividers',
      toast: 'Queued non-blocking status notifications',
    },
    footerGuide: 'Guide',
    footerComponents: 'Component docs',
  },
}

const { lang } = useData()
const copy = computed<HomeCopy>(() => (lang.value.startsWith('en') ? COPY.en : COPY.zh))
const localePrefix = computed(() => (lang.value.startsWith('en') ? '/en' : ''))
const presetOptions = computed<PresetOption[]>(() => copy.value.presets)

const injectedPreset = inject(AC_DOCS_PRESET_KEY, null)
const preset = injectedPreset ?? ref<string>('default')
const pulseEnabled = ref<boolean>(true)
const liked = ref<boolean>(false)
const energyLevel = ref<number>(35)

// Start burst navigation state
const startBurstRef = useTemplateRef<AcImpactBurstExpose>('startBurstRef')
let navTimer: ReturnType<typeof setTimeout> | undefined

// Living playground state
const comboCount = ref<number>(0)
const demoDone = ref<boolean>(false)
const demoTorn = ref<boolean>(false)
const demoConfirmed = ref<boolean>(false)
const demoMicActive = ref<boolean>(true)

const heroBgStyle = computed(() => ({
  '--ac-home-hero-light': `url("${withBase('/hero-bg-light.jpg')}")`,
  '--ac-home-hero-dark': `url("${withBase('/hero-bg-dark.jpg')}")`,
}))

const bubbleMessage = computed(() => {
  const t = copy.value
  const activeName = t.presetNames[preset.value] ?? t.presetNames.default
  return pulseEnabled.value
    ? t.bubbleActive(activeName, energyLevel.value)
    : t.bubbleStatic(activeName)
})

const features = computed<FeatureItem[]>(() => copy.value.features)

const flagshipBase = [
  { slug: 'button', name: 'AcButton', category: 'core', tone: 'primary' as const },
  { slug: 'dialog', name: 'AcDialog', category: 'overlay', tone: 'default' as const },
  { slug: 'drawer', name: 'AcDrawer', category: 'overlay', tone: 'default' as const },
  { slug: 'select', name: 'AcSelect', category: 'form', tone: 'secondary' as const },
  { slug: 'slider', name: 'AcSlider', category: 'form', tone: 'secondary' as const },
  { slug: 'knob', name: 'AcKnob', category: 'comic', tone: 'impact' as const },
  { slug: 'progress', name: 'AcProgress', category: 'feedback', tone: 'primary' as const },
  { slug: 'impact-burst', name: 'AcImpactBurst', category: 'comic', tone: 'impact' as const },
  { slug: 'onomatopoeia', name: 'AcOnomatopoeia', category: 'comic', tone: 'impact' as const },
  { slug: 'speech-bubble', name: 'AcSpeechBubble', category: 'comic', tone: 'primary' as const },
  { slug: 'table', name: 'AcTable', category: 'data', tone: 'default' as const },
  { slug: 'toast', name: 'AcToast', category: 'feedback', tone: 'secondary' as const },
]

const flagshipComponents = computed<ShowcaseItem[]>(() =>
  flagshipBase.map((item) => ({ ...item, desc: copy.value.showcase[item.slug] ?? '' })),
)

function applyPreset(value: string) {
  if (typeof document === 'undefined') return
  if (value === 'default') {
    delete document.documentElement.dataset.acPreset
  } else {
    document.documentElement.dataset.acPreset = value
  }
}

function goTo(path: string) {
  router.go(withBase(`${localePrefix.value}${path}`))
}

function isReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return true
  if (typeof document !== 'undefined') {
    const motion = document.documentElement.dataset.acMotion
    if (motion === 'reduced' || motion === 'none') return true
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function startWithBurst() {
  if (navTimer !== undefined) return
  if (typeof window === 'undefined' || isReducedMotion()) {
    goTo('/guide/getting-started')
    return
  }
  navTimer = setTimeout(() => {
    navTimer = undefined
    goTo('/guide/getting-started')
  }, 480)
}

function openLlms() {
  if (typeof window === 'undefined') return
  window.open(withBase(`${localePrefix.value}/llms.txt`), '_blank', 'noopener,noreferrer')
}

onMounted(() => {
  if (injectedPreset !== null) return
  const existing = document.documentElement.dataset.acPreset
  if (existing && presetOptions.value.some((item) => item.value === existing)) {
    preset.value = existing
  }
})

onBeforeUnmount(() => {
  if (navTimer !== undefined) {
    clearTimeout(navTimer)
    navTimer = undefined
    startBurstRef.value?.cancel()
  }
})

watch(preset, (value) => {
  if (injectedPreset === null) {
    applyPreset(value)
  }
})
</script>

<template>
  <div class="ac-home" :style="heroBgStyle">
    <section class="ac-home__hero" :aria-label="copy.heroAria">
      <div class="ac-home__hero-art" aria-hidden="true" />
      <div class="ac-home__hero-scrim" aria-hidden="true" />
      <div class="ac-home__container ac-home__hero-grid">
        <div class="ac-home__hero-copy">
          <div class="ac-home__brand-row">
            <img
              :src="withBase('/logo.svg')"
              alt="ace-comic-ui logo"
              width="48"
              height="48"
              class="ac-home__logo"
            />
            <AcTag tone="primary" variant="subtle" size="md">{{ copy.heroTag }}</AcTag>
          </div>

          <h1 class="ac-home__title">ace-comic-ui</h1>

          <p class="ac-home__subtitle">
            {{ copy.heroSubtitle[0] }}<code>llms.txt</code>{{ copy.heroSubtitle[1]
            }}<code>@layer</code>{{ copy.heroSubtitle[2] }}
          </p>

          <div class="ac-home__actions">
            <AcImpactBurst ref="startBurstRef" tone="impact" :sfx="copy.heroSfx" impact-frame>
              <AcButton variant="primary" size="lg" data-ac-fx="hero" @click="startWithBurst">
                {{ copy.start }}
              </AcButton>
            </AcImpactBurst>
            <AcBadge :value="60" tone="impact">
              <AcButton size="lg" @click="goTo('/components/button')">{{ copy.browse }}</AcButton>
            </AcBadge>
            <AcButton variant="ghost" size="lg" @click="openLlms">llms.txt ↗</AcButton>
          </div>

          <div class="ac-home__meta-tags">
            <AcTag shape="rounded" variant="outline" size="sm">W3C DTCG Tokens</AcTag>
            <AcTag shape="rounded" variant="outline" size="sm">Reka UI Primitives</AcTag>
            <AcTag shape="rounded" variant="outline" size="sm">Vapor Mode Ready</AcTag>
            <AcTag shape="rounded" variant="outline" size="sm">Zero-Any TS</AcTag>
          </div>
        </div>

        <div class="ac-home__hero-stage">
          <AcPanel halftone="corner" padding="lg" radius="lg" shadow="lg" class="ac-home__preview">
            <div class="ac-home__preview-head">
              <div class="ac-home__preview-title">
                <AcBadge dot tone="impact" />
                <span>{{ copy.previewTitle }}</span>
              </div>
              <AcTag size="sm" shape="rounded" variant="outline" tone="secondary">LIVE</AcTag>
            </div>

            <div class="ac-home__preset-block">
              <span class="ac-home__control-label">{{ copy.presetLabel }}</span>
              <div class="ac-home__segmented-wrap">
                <AcSegmented v-model="preset" :options="presetOptions" />
              </div>
            </div>

            <div class="ac-home__controls-row">
              <AcSwitch
                v-model="pulseEnabled"
                :label="copy.pulse"
                :checked-label="copy.on"
                :unchecked-label="copy.off"
                sfx="auto"
              />
              <AcLikeButton v-model="liked" :count="128" :aria-label="copy.likeAria" sfx="auto" />
            </div>

            <div class="ac-home__meters-row">
              <div class="ac-home__progress-wrap">
                <AcProgress
                  :value="energyLevel"
                  :tone="pulseEnabled ? 'impact' : 'primary'"
                  :striped="pulseEnabled"
                  :label="copy.progressLabel"
                  show-value
                  sfx="auto"
                />
              </div>
              <AcKnob
                v-model="energyLevel"
                :size="76"
                :step="5"
                :label="copy.knobLabel"
                sfx="auto"
              />
            </div>

            <div class="ac-home__bubble-wrap">
              <AcSpeechBubble
                :variant="pulseEnabled ? 'shout' : 'speech'"
                :tone="pulseEnabled ? 'primary' : 'default'"
                tail="bottom-start"
                speaker="ace-comic-ui"
              >
                {{ bubbleMessage }}
              </AcSpeechBubble>
            </div>
          </AcPanel>
        </div>
      </div>
    </section>

    <div class="ac-home__container ac-home__body">
      <section
        class="ac-home__section ac-home__playground"
        aria-labelledby="ac-home-playground-heading"
      >
        <AcDivider :label="copy.playgroundDivider" />
        <div class="ac-home__section-head">
          <div>
            <h2 id="ac-home-playground-heading" class="ac-home__section-title">
              {{ copy.playgroundTitle }}
            </h2>
            <p class="ac-home__section-desc">
              {{ copy.playgroundDesc }}
            </p>
          </div>
          <AcTag size="sm" shape="rounded" tone="impact" variant="subtle">
            {{ copy.playgroundBadge }}
          </AcTag>
        </div>

        <div class="ac-home__play-grid">
          <div class="ac-home__play-cell">
            <div class="ac-home__play-head">
              <h3 class="ac-home__play-title">{{ copy.comboTitle }}</h3>
              <AcTag size="sm" shape="rounded" variant="outline" tone="impact">AcImpactBurst</AcTag>
            </div>
            <div class="ac-home__play-stage">
              <AcImpactBurst
                tone="impact"
                :sfx="copy.comboSfx"
                impact-frame
                @burst="comboCount += 1"
              >
                <AcButton variant="impact" size="lg" data-ac-fx="hero">
                  {{ copy.comboButton }}
                </AcButton>
              </AcImpactBurst>
            </div>
            <div class="ac-home__play-foot">
              <span class="ac-home__play-hint">{{ copy.comboHint }}</span>
              <span class="ac-home__play-stat">{{ copy.comboStat(comboCount) }}</span>
            </div>
          </div>

          <div class="ac-home__play-cell">
            <div class="ac-home__play-head">
              <h3 class="ac-home__play-title">{{ copy.resultTitle }}</h3>
              <AcTag size="sm" shape="rounded" variant="outline" tone="secondary">AcResult</AcTag>
            </div>
            <div class="ac-home__play-stage ac-home__play-stage--morph">
              <Transition name="ac-morph-load">
                <AcResult
                  v-if="demoDone"
                  key="done"
                  status="success"
                  :title="copy.resultDoneTitle"
                  :description="copy.resultDoneDesc"
                  fx="hero"
                  :sfx="copy.resultSfx"
                  class="ac-home__play-result"
                />
                <AcSpinner
                  v-else
                  key="loading"
                  size="lg"
                  :orbit-text="copy.spinnerOrbit"
                  :label="copy.spinnerLabel"
                />
              </Transition>
            </div>
            <div class="ac-home__play-foot">
              <span class="ac-home__play-hint">{{ copy.resultHint }}</span>
              <AcButton
                size="sm"
                :variant="demoDone ? 'default' : 'primary'"
                data-ac-fx="off"
                @click="demoDone = !demoDone"
              >
                {{ demoDone ? copy.resultReload : copy.resultTrigger }}
              </AcButton>
            </div>
          </div>

          <div class="ac-home__play-cell">
            <div class="ac-home__play-head">
              <h3 class="ac-home__play-title">{{ copy.tearTitle }}</h3>
              <AcTag size="sm" shape="rounded" variant="outline" tone="impact">AcCard</AcTag>
            </div>
            <div class="ac-home__play-stage ac-home__play-stage--stretch">
              <AcCard
                removable
                :torn="demoTorn"
                :sfx="copy.cardSfx"
                :title="copy.cardTitle"
                :subtitle="copy.cardSubtitle"
                screentone="corner"
                @undo="demoTorn = false"
              >
                <p class="ac-home__feature-text">
                  {{ copy.cardBody }}
                </p>
                <template #footer>
                  <AcButton variant="impact" size="sm" data-ac-fx="off" @click="demoTorn = true">
                    {{ copy.tearButton }}
                  </AcButton>
                </template>
              </AcCard>
            </div>
            <div class="ac-home__play-foot">
              <span class="ac-home__play-hint">{{ copy.tearHint }}</span>
              <span class="ac-home__play-stat">{{ copy.tearState(demoTorn) }}</span>
            </div>
          </div>

          <div class="ac-home__play-cell">
            <div class="ac-home__play-head">
              <h3 class="ac-home__play-title">{{ copy.slideTitle }}</h3>
              <AcTag size="sm" shape="rounded" variant="outline" tone="primary">
                AcSlideConfirm
              </AcTag>
            </div>
            <div class="ac-home__play-stage ac-home__play-stage--stretch">
              <AcSlideConfirm
                v-model="demoConfirmed"
                :label="copy.slideLabel"
                :confirmed-label="copy.slideConfirmed"
                sfx="auto"
              />
            </div>
            <div class="ac-home__play-foot">
              <span class="ac-home__play-hint">{{ copy.slideHint }}</span>
              <AcButton
                size="sm"
                variant="ghost"
                :disabled="!demoConfirmed"
                @click="demoConfirmed = false"
              >
                {{ copy.reset }}
              </AcButton>
            </div>
          </div>

          <div class="ac-home__play-cell">
            <div class="ac-home__play-head">
              <h3 class="ac-home__play-title">{{ copy.countdownTitle }}</h3>
              <AcTag size="sm" shape="rounded" variant="outline" tone="impact">AcCountdown</AcTag>
            </div>
            <div class="ac-home__play-stage">
              <AcCountdown :initial-seconds="5" />
            </div>
            <div class="ac-home__play-foot">
              <span class="ac-home__play-hint">{{ copy.countdownHint }}</span>
              <span class="ac-home__play-stat">5s</span>
            </div>
          </div>

          <div class="ac-home__play-cell">
            <div class="ac-home__play-head">
              <h3 class="ac-home__play-title">{{ copy.voiceTitle }}</h3>
              <AcTag size="sm" shape="rounded" variant="outline" tone="secondary">
                AcVoicePulse
              </AcTag>
            </div>
            <div class="ac-home__play-stage">
              <AcVoicePulse
                v-model="demoMicActive"
                :label="demoMicActive ? copy.voiceOn : copy.voiceOff"
              />
            </div>
            <div class="ac-home__play-foot">
              <span class="ac-home__play-hint">{{ copy.voiceHint }}</span>
              <span class="ac-home__play-stat">{{ demoMicActive ? 'ON' : 'OFF' }}</span>
            </div>
          </div>
        </div>
      </section>

      <section class="ac-home__section" aria-labelledby="ac-home-features-heading">
        <AcDivider :label="copy.featuresDivider" />
        <h2 id="ac-home-features-heading" class="ac-home__sr-only">{{ copy.featuresHeading }}</h2>
        <div class="ac-home__features-grid">
          <AcCard
            v-for="item in features"
            :key="item.title"
            :title="item.title"
            :subtitle="item.summary"
            screentone="corner"
            class="ac-home__feature-card"
          >
            <template #extra>
              <AcTag size="sm" shape="rounded" tone="primary" variant="subtle">
                {{ item.badge }}
              </AcTag>
            </template>
            <p class="ac-home__feature-text">{{ item.details }}</p>
          </AcCard>
        </div>
      </section>

      <section class="ac-home__section" aria-labelledby="ac-home-showcase-heading">
        <AcDivider :label="copy.showcaseDivider" />
        <div class="ac-home__section-head">
          <h2 id="ac-home-showcase-heading" class="ac-home__section-title">
            {{ copy.showcaseTitle }}
          </h2>
          <AcButton size="sm" variant="ghost" @click="goTo('/components/accordion')">
            {{ copy.showcaseAll }}
          </AcButton>
        </div>

        <div class="ac-home__showcase-grid">
          <a
            v-for="comp in flagshipComponents"
            :key="comp.slug"
            :href="withBase(`${localePrefix}/components/${comp.slug}`)"
            class="ac-home__comp-link"
          >
            <AcCard interactive class="ac-home__comp-card">
              <div class="ac-home__comp-head">
                <span class="ac-home__comp-name">{{ comp.name }}</span>
                <AcTag size="sm" shape="rounded" variant="subtle" :tone="comp.tone">
                  {{ comp.category }}
                </AcTag>
              </div>
              <p class="ac-home__comp-desc">{{ comp.desc }}</p>
            </AcCard>
          </a>
        </div>
      </section>

      <footer class="ac-home__footer">
        <AcDivider variant="dashed" />
        <div class="ac-home__footer-inner">
          <div class="ac-home__footer-brand">
            <img :src="withBase('/logo.svg')" alt="ace-comic-ui" width="24" height="24" />
            <span>ace-comic-ui · Vue 3.5+ Comic Design System</span>
          </div>
          <div class="ac-home__footer-links">
            <a :href="withBase(`${localePrefix}/guide/getting-started`)">{{ copy.footerGuide }}</a>
            <a :href="withBase(`${localePrefix}/components/button`)">{{ copy.footerComponents }}</a>
            <a
              :href="withBase(`${localePrefix}/llms.txt`)"
              target="_blank"
              rel="noopener noreferrer"
            >
              llms.txt
            </a>
            <a
              :href="withBase(`${localePrefix}/llms-full.txt`)"
              target="_blank"
              rel="noopener noreferrer"
            >
              llms-full.txt
            </a>
          </div>
        </div>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.ac-home {
  --ac-home-hero-bg: var(--ac-home-hero-light);
  position: relative;
  min-block-size: calc(100vh - var(--vp-nav-height, 64px));
  background-color: var(--ac-color-canvas);
  color: var(--ac-color-ink);
  font-family: var(--ac-font-family-sans);
  overflow-x: clip;
}

.ac-home__container {
  inline-size: min(1240px, 100%);
  margin-inline: auto;
  padding-inline: clamp(20px, 4vw, 48px);
  box-sizing: border-box;
}

.ac-home__hero {
  position: relative;
  z-index: 2;
  overflow: visible;
  padding-block: clamp(52px, 7vw, 96px);
  border-block-end: var(--ac-border-width-default) solid var(--ac-color-border);
  background-color: var(--ac-color-canvas);
}

.ac-home__hero-art {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background-image: var(--ac-home-hero-bg);
  background-size: cover;
  background-position: right center;
  background-repeat: no-repeat;
}

.ac-home__hero-art::after {
  content: '';
  position: absolute;
  inset: 0;
  opacity: 0;
  pointer-events: none;
}

.ac-home__hero-scrim {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background: linear-gradient(
    90deg,
    color-mix(in srgb, var(--ac-color-canvas) 82%, transparent) 0%,
    color-mix(in srgb, var(--ac-color-canvas) 54%, transparent) 48%,
    color-mix(in srgb, var(--ac-color-canvas) 6%, transparent) 100%
  );
}

.ac-home__hero-grid {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
  align-items: center;
  gap: clamp(28px, 4vw, 56px);
}

.ac-home__hero-copy {
  display: flex;
  flex-direction: column;
  gap: var(--ac-space-5);
  min-inline-size: 0;
}

.ac-home__brand-row {
  display: flex;
  align-items: center;
  gap: var(--ac-space-3);
  flex-wrap: wrap;
}

.ac-home__logo {
  display: block;
  inline-size: 48px;
  block-size: 48px;
  flex-shrink: 0;
}

.ac-home__title {
  margin: 0;
  font-family: var(--ac-font-family-display);
  font-size: clamp(2.5rem, 5vw, 4.25rem);
  font-weight: var(--ac-font-weight-black);
  line-height: 1.05;
  letter-spacing: -0.025em;
  color: var(--ac-color-ink);
  text-shadow: 3px 3px 0 var(--ac-color-primary-subtle);
}

.ac-home__subtitle {
  margin: 0;
  max-inline-size: 34rem;
  font-size: clamp(1rem, 1.35vw, 1.15rem);
  line-height: var(--ac-font-line-height-relaxed);
  color: var(--ac-color-ink-muted);
}

.ac-home__subtitle code {
  padding-inline: 5px;
  padding-block: 1px;
  border: var(--ac-border-width-hairline) solid var(--ac-color-border-subtle);
  border-radius: var(--ac-radius-xs);
  background-color: var(--ac-color-surface);
  color: var(--ac-color-ink);
  font-family: var(--ac-font-family-mono);
  font-size: 0.9em;
}

.ac-home__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--ac-space-4);
  padding-block-start: var(--ac-space-1);
  overflow: visible;
}

.ac-home__meta-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ac-space-2);
}

.ac-home__hero-stage {
  min-inline-size: 0;
  display: flex;
  justify-content: flex-end;
  overflow: visible;
}

.ac-home__preview {
  inline-size: min(496px, 100%);
  overflow: visible;
}

.ac-home__preview :deep(.ac-panel__body) {
  display: flex;
  flex-direction: column;
  gap: var(--ac-space-4);
  overflow: visible;
}

.ac-home__preview-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ac-space-3);
}

.ac-home__preview-title {
  display: inline-flex;
  align-items: center;
  gap: var(--ac-space-2);
  font-size: var(--ac-font-size-sm);
  font-weight: var(--ac-font-weight-bold);
  color: var(--ac-color-ink);
}

.ac-home__preset-block {
  display: flex;
  flex-direction: column;
  gap: var(--ac-space-2);
}

.ac-home__control-label {
  font-size: var(--ac-font-size-xs);
  font-weight: var(--ac-font-weight-bold);
  color: var(--ac-color-ink-muted);
  letter-spacing: 0.02em;
}

.ac-home__segmented-wrap {
  max-inline-size: 100%;
  overflow-x: auto;
  padding-block-end: 4px;
  padding-inline-end: 4px;
}

.ac-home__controls-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--ac-space-3);
  overflow: visible;
}

.ac-home__meters-row {
  display: flex;
  align-items: center;
  gap: var(--ac-space-12, 3rem);
  padding-inline-end: var(--ac-space-12, 3rem);
  padding-block-start: var(--ac-space-4);
  overflow: visible;
}

.ac-home__progress-wrap {
  flex: 1;
  min-inline-size: 0;
}

.ac-home__bubble-wrap {
  display: flex;
  padding-block-end: var(--ac-space-2);
}

.ac-home__body {
  display: flex;
  flex-direction: column;
  gap: clamp(36px, 5vw, 56px);
  padding-block: clamp(36px, 5vw, 60px);
}

.ac-home__section {
  display: flex;
  flex-direction: column;
  gap: var(--ac-space-6);
}

.ac-home__section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ac-space-3);
  flex-wrap: wrap;
}

.ac-home__section-title {
  margin: 0;
  font-size: var(--ac-font-size-xl);
  font-weight: var(--ac-font-weight-black);
  color: var(--ac-color-ink);
}

.ac-home__section-desc {
  margin: var(--ac-space-1) 0 0;
  font-size: var(--ac-font-size-sm);
  line-height: var(--ac-font-line-height-normal);
  color: var(--ac-color-ink-muted);
}

.ac-home__playground {
  position: relative;
  z-index: 1;
  overflow: visible;
}

.ac-home__play-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--ac-space-6);
  overflow: visible;
}

.ac-home__play-cell {
  position: relative;
  z-index: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: var(--ac-space-4);
  min-inline-size: 0;
  min-block-size: 248px;
  padding: var(--ac-space-5);
  box-sizing: border-box;
  overflow: visible;
  border: var(--ac-border-width-default) solid var(--ac-color-border);
  border-radius: var(--ac-radius-panel);
  background-color: var(--ac-color-surface);
  box-shadow: var(--ac-shadow-hard-sm) var(--ac-shadow-hard-sm) 0 0 var(--ac-color-shadow);
}

.ac-home__play-cell:hover,
.ac-home__play-cell:focus-within {
  z-index: 5;
}

.ac-home__play-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ac-space-2);
  flex-wrap: wrap;
}

.ac-home__play-title {
  margin: 0;
  font-size: var(--ac-font-size-md);
  font-weight: var(--ac-font-weight-black);
  color: var(--ac-color-ink);
}

.ac-home__play-stage {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--ac-space-3);
  padding-block: var(--ac-space-3);
  overflow: visible;
}

.ac-home__play-stage--morph {
  position: relative;
  min-block-size: 208px;
}

.ac-morph-load-enter-active {
  transition:
    opacity 220ms var(--ac-motion-easing-snappy),
    transform 220ms var(--ac-motion-easing-overshoot);
}

.ac-morph-load-leave-active {
  position: absolute;
  transition:
    opacity 180ms cubic-bezier(0.16, 1, 0.3, 1),
    transform 180ms cubic-bezier(0.16, 1, 0.3, 1);
}

.ac-morph-load-enter-from {
  opacity: 0;
  transform: scale(0.84);
}

.ac-morph-load-leave-to {
  opacity: 0;
  transform: rotate(90deg) scale(1.2);
}

@media (prefers-reduced-motion: reduce) {
  .ac-morph-load-enter-active,
  .ac-morph-load-leave-active {
    transition: none;
  }
}

.ac-home__play-stage--stretch {
  align-items: stretch;
}

.ac-home__play-result {
  padding: var(--ac-space-2);
}

.ac-home__play-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ac-space-2);
  padding-block-start: var(--ac-space-3);
  border-block-start: var(--ac-border-width-hairline) solid var(--ac-color-border-subtle);
}

.ac-home__play-hint {
  font-size: var(--ac-font-size-xs);
  color: var(--ac-color-ink-muted);
}

.ac-home__play-stat {
  font-family: var(--ac-font-family-mono);
  font-size: var(--ac-font-size-xs);
  font-weight: var(--ac-font-weight-black);
  font-variant-numeric: tabular-nums;
  color: var(--ac-color-primary);
  white-space: nowrap;
}

.ac-home__sr-only {
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}

.ac-home__features-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--ac-space-5);
}

.ac-home__feature-card {
  block-size: 100%;
}

.ac-home__feature-text {
  margin: 0;
  color: var(--ac-color-ink-muted);
  font-size: var(--ac-font-size-sm);
  line-height: var(--ac-font-line-height-relaxed);
}

.ac-home__showcase-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: var(--ac-space-4);
}

.ac-home__comp-link {
  display: block;
  color: inherit;
  text-decoration: none;
  border-radius: var(--ac-radius-panel);
}

.ac-home__comp-link:focus-visible {
  outline: 3px solid var(--ac-color-focus-ring);
  outline-offset: 3px;
}

.ac-home__comp-card {
  block-size: 100%;
}

.ac-home__comp-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ac-space-2);
  margin-block-end: var(--ac-space-2);
}

.ac-home__comp-name {
  font-family: var(--ac-font-family-mono);
  font-size: var(--ac-font-size-sm);
  font-weight: var(--ac-font-weight-bold);
  color: var(--ac-color-ink);
}

.ac-home__comp-desc {
  margin: 0;
  font-size: var(--ac-font-size-xs);
  line-height: var(--ac-font-line-height-normal);
  color: var(--ac-color-ink-muted);
}

.ac-home__footer {
  display: flex;
  flex-direction: column;
  gap: var(--ac-space-5);
  padding-block-start: var(--ac-space-2);
}

.ac-home__footer-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ac-space-4);
  flex-wrap: wrap;
  font-size: var(--ac-font-size-xs);
  color: var(--ac-color-ink-muted);
}

.ac-home__footer-brand {
  display: inline-flex;
  align-items: center;
  gap: var(--ac-space-2);
  font-weight: var(--ac-font-weight-semibold);
}

.ac-home__footer-links {
  display: inline-flex;
  align-items: center;
  gap: var(--ac-space-4);
  flex-wrap: wrap;
}

.ac-home__footer-links a {
  color: var(--ac-color-ink);
  font-weight: var(--ac-font-weight-semibold);
  text-decoration: none;
}

.ac-home__footer-links a:hover {
  color: var(--ac-color-primary);
  text-decoration: underline;
  text-underline-offset: 3px;
}

@media (max-width: 1024px) {
  .ac-home__play-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 900px) {
  .ac-home__hero-grid {
    grid-template-columns: 1fr;
  }

  .ac-home__hero-scrim {
    background: color-mix(in srgb, var(--ac-color-canvas) 84%, transparent);
  }

  .ac-home__hero-stage {
    justify-content: stretch;
  }

  .ac-home__preview {
    inline-size: 100%;
  }

  .ac-home__features-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 680px) {
  .ac-home__play-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .ac-home__preview :deep(.ac-panel__body) {
    padding: var(--ac-space-4);
  }

  .ac-home__segmented-wrap :deep(.ac-segmented__item) {
    min-inline-size: 40px;
    padding-inline: var(--ac-space-3);
  }

  .ac-home__meters-row {
    flex-direction: column;
    align-items: stretch;
    padding-inline-end: 0;
    gap: var(--ac-space-6);
  }

  .ac-home__meters-row :deep(.ac-knob) {
    align-self: center;
  }

  .ac-home__actions {
    gap: var(--ac-space-3);
  }
}
</style>

<style>
[data-theme='dark'] .ac-home,
html.dark .ac-home {
  --ac-home-hero-bg: var(--ac-home-hero-dark);
}

[data-ac-preset='mono'] .ac-home__hero-art {
  filter: grayscale(1) contrast(1.06);
}

[data-ac-preset='crimson'] .ac-home__hero-art {
  filter: grayscale(0.9) contrast(1.08);
}

[data-ac-preset='crimson'] .ac-home__hero-art::after {
  opacity: 1;
  background: linear-gradient(
    115deg,
    transparent 38%,
    color-mix(in srgb, var(--ac-color-crimson-500) 24%, transparent) 100%
  );
}
</style>

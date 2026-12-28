<script setup lang="ts">
import {
  AcBadge,
  AcButton,
  AcCard,
  AcDivider,
  AcKnob,
  AcLikeButton,
  AcPanel,
  AcProgress,
  AcSegmented,
  AcSpeechBubble,
  AcSwitch,
  AcTag,
} from '@ace-comic/ui'
import { useRouter, withBase } from 'vitepress'
import { computed, onMounted, ref, watch } from 'vue'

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

const router = useRouter()

const presetOptions: PresetOption[] = [
  { label: '默认', value: 'default' },
  { label: '绯红', value: 'crimson' },
  { label: '赛博', value: 'cyber' },
  { label: '单色', value: 'mono' },
]

const preset = ref<string>('default')
const pulseEnabled = ref<boolean>(true)
const liked = ref<boolean>(false)
const energyLevel = ref<number>(75)

const heroBgStyle = computed(() => ({
  '--ac-home-hero-light': `url("${withBase('/hero-bg-light.jpg')}")`,
  '--ac-home-hero-dark': `url("${withBase('/hero-bg-dark.jpg')}")`,
}))

const presetLabelMap: Record<string, string> = {
  default: '电光钴蓝',
  crimson: '绯红冲击',
  cyber: '赛博青蓝',
  mono: '冷墨单色',
}

const bubbleMessage = computed(() => {
  const activeName = presetLabelMap[preset.value] ?? '电光钴蓝'
  if (pulseEnabled.value) {
    return `当前预设：${activeName}。整站 CSS Token 已实时同步，输出功率 ${energyLevel.value}%。`
  }
  return `已切换至静态预览（${activeName}），可随时开启能量脉冲查看条纹动效。`
})

const features: FeatureItem[] = [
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
]

const flagshipComponents: ShowcaseItem[] = [
  { slug: 'button', name: 'AcButton', category: 'core', desc: '硬阴影胶囊按钮与点击星爆', tone: 'primary' },
  { slug: 'dialog', name: 'AcDialog', category: 'overlay', desc: '焦点锁定的漫画分镜对话框', tone: 'default' },
  { slug: 'drawer', name: 'AcDrawer', category: 'overlay', desc: '四向滑出的侧边抽屉面板', tone: 'default' },
  { slug: 'select', name: 'AcSelect', category: 'form', desc: '完整键盘支持的高对比选择器', tone: 'secondary' },
  { slug: 'slider', name: 'AcSlider', category: 'form', desc: '利落粗描边数值滑动条', tone: 'secondary' },
  { slug: 'knob', name: 'AcKnob', category: 'comic', desc: '底部半弧网点旋转刻度盘', tone: 'impact' },
  { slug: 'progress', name: 'AcProgress', category: 'feedback', desc: '条纹蓄能槽与无障碍进度条', tone: 'primary' },
  { slug: 'impact-burst', name: 'AcImpactBurst', category: 'comic', desc: '轻量纯 SVG 爆裂放射线框', tone: 'impact' },
  { slug: 'onomatopoeia', name: 'AcOnomatopoeia', category: 'comic', desc: '可配置字效与描边倾斜标签', tone: 'impact' },
  { slug: 'speech-bubble', name: 'AcSpeechBubble', category: 'comic', desc: '支持 RTL 镜像的对白气泡', tone: 'primary' },
  { slug: 'table', name: 'AcTable', category: 'data', desc: '清晰网格分割的数据表格', tone: 'default' },
  { slug: 'toast', name: 'AcToast', category: 'feedback', desc: '排队式非阻塞状态通知', tone: 'secondary' },
]

function applyPreset(value: string) {
  if (typeof document === 'undefined') return
  if (value === 'default') {
    delete document.documentElement.dataset.acPreset
  } else {
    document.documentElement.dataset.acPreset = value
  }
}

function goTo(path: string) {
  router.go(withBase(path))
}

function openLlms() {
  if (typeof window === 'undefined') return
  window.open(withBase('/llms.txt'), '_blank', 'noopener,noreferrer')
}

onMounted(() => {
  const existing = document.documentElement.dataset.acPreset
  if (existing && presetOptions.some((item) => item.value === existing)) {
    preset.value = existing
  }
})

watch(preset, (value) => {
  applyPreset(value)
})
</script>

<template>
  <div class="ac-home" :style="heroBgStyle">
    <section class="ac-home__hero" aria-label="ace-comic-ui 介绍">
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
            <AcTag tone="primary" variant="subtle" size="md">Vue 3.5+ · 60 组件</AcTag>
          </div>

          <h1 class="ac-home__title">ace-comic-ui</h1>

          <p class="ac-home__subtitle">
            冷白电青漫画风格、可组合、面向 AI 的 Vue 3.5+ 组件库。单源自动生成 API 文档与
            <code>llms.txt</code>，纯 CSS <code>@layer</code> 分层令牌，零 Tailwind 锁定。
          </p>

          <div class="ac-home__actions">
            <AcButton variant="primary" size="lg" :burst="true" @click="goTo('/guide/getting-started')">
              快速开始
            </AcButton>
            <AcBadge :value="60" tone="primary">
              <AcButton size="lg" @click="goTo('/components/button')">浏览组件</AcButton>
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
                <AcBadge dot tone="primary" />
                <span>实时交互预览</span>
              </div>
              <AcTag size="sm" shape="rounded" variant="outline" tone="secondary">LIVE</AcTag>
            </div>

            <div class="ac-home__preset-block">
              <span class="ac-home__control-label">主题预设（同步整站）</span>
              <div class="ac-home__segmented-wrap">
                <AcSegmented v-model="preset" :options="presetOptions" />
              </div>
            </div>

            <div class="ac-home__controls-row">
              <AcSwitch
                v-model="pulseEnabled"
                label="能量脉冲"
                checked-label="开"
                unchecked-label="关"
              />
              <AcLikeButton v-model="liked" :count="128" aria-label="点赞 ace-comic-ui" />
            </div>

            <div class="ac-home__meters-row">
              <div class="ac-home__progress-wrap">
                <AcProgress
                  :value="energyLevel"
                  :tone="pulseEnabled ? 'impact' : 'primary'"
                  :striped="pulseEnabled"
                  label="蓄能进度"
                  show-value
                />
              </div>
              <AcKnob v-model="energyLevel" :size="68" :step="5" label="功率" />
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
      <section class="ac-home__section" aria-labelledby="ac-home-features-heading">
        <AcDivider label="核心架构" />
        <h2 id="ac-home-features-heading" class="ac-home__sr-only">核心架构</h2>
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
        <AcDivider label="精选组件" />
        <div class="ac-home__section-head">
          <h2 id="ac-home-showcase-heading" class="ac-home__section-title">12 个代表组件</h2>
          <AcButton size="sm" variant="ghost" @click="goTo('/components/accordion')">
            查看全部 60 个组件 →
          </AcButton>
        </div>

        <div class="ac-home__showcase-grid">
          <a
            v-for="comp in flagshipComponents"
            :key="comp.slug"
            :href="withBase(`/components/${comp.slug}`)"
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
            <img
              :src="withBase('/logo.svg')"
              alt="ace-comic-ui"
              width="24"
              height="24"
            />
            <span>ace-comic-ui · Vue 3.5+ Comic Design System</span>
          </div>
          <div class="ac-home__footer-links">
            <a :href="withBase('/guide/getting-started')">指南</a>
            <a :href="withBase('/components/button')">组件文档</a>
            <a :href="withBase('/llms.txt')" target="_blank" rel="noopener noreferrer">llms.txt</a>
            <a :href="withBase('/llms-full.txt')" target="_blank" rel="noopener noreferrer">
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
  padding-block: clamp(52px, 7vw, 96px);
  border-block-end: var(--ac-border-width-default) solid var(--ac-color-border);
  background-color: var(--ac-color-canvas);
  background-image: var(--ac-home-hero-bg);
  background-size: cover;
  background-position: right center;
  background-repeat: no-repeat;
}

.ac-home__hero-scrim {
  position: absolute;
  inset: 0;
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
}

.ac-home__preview {
  inline-size: min(460px, 100%);
}

.ac-home__preview :deep(.ac-panel__body) {
  display: flex;
  flex-direction: column;
  gap: var(--ac-space-4);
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
}

.ac-home__controls-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--ac-space-3);
}

.ac-home__meters-row {
  display: flex;
  align-items: center;
  gap: var(--ac-space-5);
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
</style>

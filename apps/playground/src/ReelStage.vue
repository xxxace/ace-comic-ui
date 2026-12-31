<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import {
  AcBadge,
  AcButton,
  AcCard,
  AcConfigProvider,
  AcCountdown,
  AcDialog,
  AcIcon,
  AcImpactBurst,
  AcKnob,
  AcLikeButton,
  AcOnomatopoeia,
  AcPanel,
  AcProgress,
  AcRating,
  AcResult,
  AcSlideConfirm,
  AcSpeechBubble,
  AcSpeedLines,
  AcSpinner,
  AcSwitch,
  AcTag,
  AcVoicePulse,
  type AcImpactBurstExpose,
} from 'ace-comic-ui'

type ReelScene =
  | 'hook'
  | 'brand'
  | 'slide-tear'
  | 'controls'
  | 'result-dialog'
  | 'themes'
  | 'github-fallback'
  | 'cta'

type ReelTheme = 'light' | 'dark'
type ReelPreset = 'default' | 'crimson' | 'cyber' | 'mono'

interface ReelStatePatch {
  scene?: ReelScene
  theme?: ReelTheme
  preset?: ReelPreset
  headline?: string
  subline?: string
  coverBadge?: boolean
  slideConfirmed?: boolean
  cardTorn?: boolean
  liked?: boolean
  likeCount?: number
  switchOn?: boolean
  rating?: number
  knobVal?: number
  voiceOn?: boolean
  progressVal?: number
  resultMode?: 'spinner' | 'result' | 'dialog'
  dialogOpen?: boolean
}

interface AcReelController {
  setState: (patch: ReelStatePatch) => void
  triggerHookBurst: () => void
  reset: () => void
  scenes: readonly ReelScene[]
}

declare global {
  interface Window {
    acReel?: AcReelController
  }
}

const params = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '')
const isRecordMode = params.get('record') === '1'

const SCENES: readonly ReelScene[] = [
  'hook',
  'brand',
  'slide-tear',
  'controls',
  'result-dialog',
  'themes',
  'github-fallback',
  'cta',
]

const PRESET_LABELS: Record<ReelPreset, string> = {
  default: 'default · 冷白电青',
  crimson: 'crimson · 热血绯红',
  cyber: 'cyber · 赛博电青',
  mono: 'mono · 原稿黑白',
}

const ECHO_ITEMS = [
  { text: '轰', scale: 0.62, offsetX: -12, offsetY: 12, rotateDeg: -16, delayMs: 0 },
  { text: '轰', scale: 0.78, offsetX: -2, offsetY: 2, rotateDeg: -8, delayMs: 70 },
  { text: '轰', scale: 0.96, offsetX: 8, offsetY: -6, rotateDeg: -2, delayMs: 140 },
  {
    text: '咚!!',
    tone: 'impact' as const,
    scale: 1.18,
    offsetX: 16,
    offsetY: -10,
    rotateDeg: 4,
    delayMs: 210,
  },
]

const scene = ref<ReelScene>((params.get('scene') as ReelScene) || 'hook')
const theme = ref<ReelTheme>(params.get('theme') === 'dark' ? 'dark' : 'light')
const preset = ref<ReelPreset>(
  (['default', 'crimson', 'cyber', 'mono'].includes(params.get('preset') ?? '')
    ? params.get('preset')
    : 'default') as ReelPreset,
)
const headline = ref('')
const subline = ref('')
const coverBadge = ref(false)

const slideConfirmed = ref(false)
const cardTorn = ref(false)
const liked = ref(false)
const likeCount = ref(128)
const switchOn = ref(false)
const rating = ref(3)
const knobVal = ref(32)
const voiceOn = ref(false)
const progressVal = ref(34)
const resultMode = ref<'spinner' | 'result' | 'dialog'>('spinner')
const dialogOpen = ref(false)
const resultKey = ref(0)

const hookBurstRef = useTemplateRef<AcImpactBurstExpose>('hookBurstRef')

const sceneIndex = computed(() => SCENES.indexOf(scene.value) + 1)
const presetLabel = computed(() => PRESET_LABELS[preset.value])

function applyDefaultCopy(nextScene: ReelScene) {
  if (nextScene === 'hook') {
    headline.value = '别再用千篇一律的 UI 了'
    subline.value = 'Vue 3.5 · 漫画爆裂交互'
  } else if (nextScene === 'brand') {
    headline.value = 'ace-comic-ui'
    subline.value = '60 个真·漫画风组件，零黄底'
  } else if (nextScene === 'slide-tear') {
    headline.value = '滑块锁死 · 卡片撕裂'
    subline.value = '状态机驱动动效，撕完还能撤销'
  } else if (nextScene === 'controls') {
    headline.value = '连点都有手感反馈'
    subline.value = '点赞 · 开关 · 旋钮 · 声纹 · 蓄能槽'
  } else if (nextScene === 'result-dialog') {
    headline.value = '弹窗 · 气泡 · 结果页'
    subline.value = '能直接做完整应用，不止特效'
  } else if (nextScene === 'themes') {
    headline.value = '4 套预设 × 明暗秒切'
    subline.value = '纯 CSS 变量 @layer · 不绑 Tailwind'
  } else if (nextScene === 'github-fallback') {
    headline.value = 'GitHub 搜索仓库'
    subline.value = 'xxxace / ace-comic-ui'
  } else if (nextScene === 'cta') {
    headline.value = '先 Star 防走丢'
    subline.value = '欢迎提 Issue 或分享优化建议'
  }
}

function resetState() {
  slideConfirmed.value = false
  cardTorn.value = false
  liked.value = false
  likeCount.value = 128
  switchOn.value = false
  rating.value = 3
  knobVal.value = 32
  voiceOn.value = false
  progressVal.value = 34
  resultMode.value = 'spinner'
  dialogOpen.value = false
  coverBadge.value = false
  theme.value = 'light'
  preset.value = 'default'
  scene.value = 'hook'
  applyDefaultCopy('hook')
}

function setState(patch: ReelStatePatch) {
  if (patch.scene !== undefined) {
    scene.value = patch.scene
    if (patch.headline === undefined && patch.subline === undefined) {
      applyDefaultCopy(patch.scene)
    }
  }
  if (patch.theme !== undefined) theme.value = patch.theme
  if (patch.preset !== undefined) preset.value = patch.preset
  if (patch.headline !== undefined) headline.value = patch.headline
  if (patch.subline !== undefined) subline.value = patch.subline
  if (patch.coverBadge !== undefined) coverBadge.value = patch.coverBadge
  if (patch.slideConfirmed !== undefined) slideConfirmed.value = patch.slideConfirmed
  if (patch.cardTorn !== undefined) cardTorn.value = patch.cardTorn
  if (patch.liked !== undefined) liked.value = patch.liked
  if (patch.likeCount !== undefined) likeCount.value = patch.likeCount
  if (patch.switchOn !== undefined) switchOn.value = patch.switchOn
  if (patch.rating !== undefined) rating.value = patch.rating
  if (patch.knobVal !== undefined) knobVal.value = patch.knobVal
  if (patch.voiceOn !== undefined) voiceOn.value = patch.voiceOn
  if (patch.progressVal !== undefined) progressVal.value = patch.progressVal
  if (patch.resultMode !== undefined) {
    if (patch.resultMode === 'result' && resultMode.value !== 'result') {
      resultKey.value += 1
    }
    resultMode.value = patch.resultMode
  }
  if (patch.dialogOpen !== undefined) dialogOpen.value = patch.dialogOpen
}

applyDefaultCopy(scene.value)

onMounted(() => {
  window.acReel = {
    setState,
    triggerHookBurst: () => hookBurstRef.value?.trigger(),
    reset: resetState,
    scenes: SCENES,
  }
})

onBeforeUnmount(() => {
  delete window.acReel
})
</script>

<template>
  <AcConfigProvider :theme="theme" :preset="preset" mood="comic" class="rl-provider">
    <div class="rl-viewport" :class="{ 'rl-viewport--record': isRecordMode }">
      <div class="rl-canvas" :data-reel-scene="scene" :data-reel-preset="preset">
        <!-- Subtle background focus lines on hero / brand / cta scenes -->
        <AcSpeedLines
          v-if="scene === 'hook' || scene === 'cta'"
          mode="focus"
          :tone="scene === 'hook' ? 'impact' : 'primary'"
          :opacity="scene === 'hook' ? 0.22 : 0.16"
          class="rl-bg-lines"
        />

        <!-- Safe-zone top bar -->
        <header class="rl-top">
          <div class="rl-brand-pill">
            <span class="rl-brand-dot" aria-hidden="true" />
            <span>ace-comic-ui</span>
          </div>
          <span v-if="!coverBadge" class="rl-counter">0{{ sceneIndex }} / 0{{ SCENES.length }}</span>
        </header>

        <!-- Headline strip (always clear of mobile UI chrome) -->
        <div class="rl-head">
          <span v-if="coverBadge" class="rl-cover-kicker">Vue 3.5 漫画组件库</span>
          <h1 class="rl-headline" :class="{ 'rl-headline--xl': scene === 'brand' || coverBadge }">
            {{ headline }}
          </h1>
          <p v-if="subline" class="rl-subline">{{ subline }}</p>
        </div>

        <!-- Primary focal stage (1 clear lead per scene) -->
        <main class="rl-stage">
          <!-- SCENE 1: HOOK -->
          <section v-if="scene === 'hook'" class="rl-scene rl-scene--center">
            <div class="rl-hook-wrap">
              <AcImpactBurst
                ref="hookBurstRef"
                tone="impact"
                intensity="lg"
                sfx="咚!!"
                slash
                droplets
                impact-frame
              >
                <AcButton data-reel-btn="hook" variant="primary" size="lg" class="rl-hook-btn">
                  必杀确认
                </AcButton>
              </AcImpactBurst>
            </div>
            <div class="rl-hook-chips">
              <AcTag tone="primary" size="sm">60 组件</AcTag>
              <AcTag tone="impact" size="sm">零黄底</AcTag>
              <AcTag variant="outline" size="sm">TypeScript</AcTag>
            </div>
          </section>

          <!-- SCENE 2: BRAND (OLED Dark reveal) -->
          <section v-else-if="scene === 'brand'" class="rl-scene rl-scene--stack">
            <AcPanel halftone="corner" radius="lg" padding="lg" class="rl-card-wide">
              <div class="rl-panel-stack rl-panel-center">
                <div class="rl-brand-hero">
                  <div class="rl-brand-hero-scale">
                    <AcOnomatopoeia
                      :key="`${scene}-${preset}`"
                      mode="arc-stamp"
                      :items="ECHO_ITEMS"
                    />
                  </div>
                </div>
                <div class="rl-brand-tags">
                  <AcTag tone="primary">60 个组件</AcTag>
                  <AcTag tone="secondary">4 套预设</AcTag>
                  <AcTag tone="impact">WCAG 2.2 AA</AcTag>
                </div>
              </div>
            </AcPanel>
            <AcSpeechBubble tone="secondary" tail="top-start" class="rl-bubble-wide">
              网点、拟声词、硬阴影与状态机动效，不是只换了黑边。
            </AcSpeechBubble>
          </section>

          <!-- SCENE 3: SLIDE CONFIRM + CARD TEAR -->
          <section v-else-if="scene === 'slide-tear'" class="rl-scene rl-scene--stack">
            <AcPanel radius="lg" padding="lg" class="rl-card-wide">
              <div class="rl-panel-stack">
                <div class="rl-mini-label">01 · 滑动确认</div>
                <div class="rl-zoom-md">
                  <AcSlideConfirm
                    v-model="slideConfirmed"
                    label="向右滑动触发批准"
                    confirmed-label="已强力批准 ✓"
                    sfx="auto"
                  />
                </div>
              </div>
            </AcPanel>

            <AcPanel radius="lg" padding="lg" class="rl-card-wide">
              <div class="rl-panel-stack">
                <div class="rl-mini-label">02 · 锯齿撕裂移除</div>
                <div class="rl-tear-wrap">
                  <AcCard
                    removable
                    :torn="cardTorn"
                    sfx="auto"
                    title="夏日相册"
                    subtitle="248 FILES · 点击撕裂保留撤销槽"
                    @undo="cardTorn = false"
                  >
                    <template #extra>
                      <AcButton
                        data-reel-btn="tear"
                        size="sm"
                        variant="impact"
                        @click="cardTorn = true"
                      >
                        删除
                      </AcButton>
                    </template>
                    <div class="rl-tags-row">
                      <AcTag shape="rounded" size="sm">PNG</AcTag>
                      <AcTag shape="rounded" size="sm" variant="outline" tone="impact">
                        MP4 2.0 GB
                      </AcTag>
                    </div>
                  </AcCard>
                </div>
              </div>
            </AcPanel>
          </section>

          <!-- SCENE 4: HIGH-DENSITY MICRO-INTERACTIONS -->
          <section v-else-if="scene === 'controls'" class="rl-scene rl-scene--stack">
            <AcPanel halftone="corner" radius="lg" padding="lg" class="rl-card-wide">
              <div class="rl-panel-stack">
                <div class="rl-ctrl-row">
                  <AcLikeButton
                    v-model="liked"
                    data-reel-btn="like"
                    :count="likeCount"
                    sfx="auto"
                    aria-label="点赞"
                  />
                  <AcSwitch
                    v-model="switchOn"
                    data-reel-btn="switch"
                    size="lg"
                    label="消息通知"
                    sfx="auto"
                  />
                  <AcBadge :value="3" tone="impact">
                    <AcButton icon-only size="md" aria-label="提醒">
                      <AcIcon :size="18">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          stroke-width="2.2"
                          aria-hidden="true"
                        >
                          <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                        </svg>
                      </AcIcon>
                    </AcButton>
                  </AcBadge>
                </div>
                <div class="rl-ctrl-row rl-ctrl-row--center">
                  <AcRating v-model="rating" :max="5" aria-label="评分" />
                </div>
              </div>
            </AcPanel>

            <AcPanel radius="lg" padding="lg" class="rl-card-wide rl-knob-panel">
              <div class="rl-ctrl-row rl-ctrl-row--spread rl-knob-row">
                <div class="rl-knob-wrap">
                  <AcKnob
                    v-model="knobVal"
                    data-reel-knob
                    label="轰鸣音量"
                    sfx="auto"
                    :size="90"
                  />
                </div>
                <div class="rl-ctrl-col">
                  <AcVoicePulse v-model="voiceOn" label="声纹拟音" />
                  <AcCountdown :initial-seconds="12" />
                </div>
              </div>
            </AcPanel>

            <AcPanel radius="lg" padding="lg" class="rl-card-wide">
              <AcProgress
                :value="progressVal"
                tone="impact"
                striped
                show-value
                sfx="满格!!"
                label="连击蓄能槽"
              />
            </AcPanel>
          </section>

          <!-- SCENE 5: RESULT + DIALOG + SPEECH BUBBLES -->
          <section v-else-if="scene === 'result-dialog'" class="rl-scene rl-scene--stack">
            <AcPanel radius="lg" padding="lg" class="rl-card-wide">
              <div class="rl-result-inner">
                <div v-if="resultMode === 'spinner'" class="rl-spinner-wrap">
                  <AcSpinner size="lg" orbit-text="转" label="运算蓄力中..." />
                </div>
                <AcResult
                  v-else-if="resultMode === 'result'"
                  :key="resultKey"
                  status="success"
                  fx="hero"
                  sfx="完成!!"
                  title="任务完成！"
                  description="获得隐藏漫画分镜 ×1"
                />
                <div v-else class="rl-bubble-stack">
                  <AcSpeechBubble speaker="小漫" tail="bottom-start">
                    能做正经后台和弹窗吗？
                  </AcSpeechBubble>
                  <AcSpeechBubble variant="shout" tone="impact" shadow="accent" tail="bottom-end">
                    必须能！Reka UI 无障碍底座
                  </AcSpeechBubble>
                </div>
              </div>
            </AcPanel>

            <div class="rl-dialog-preview">
              <AcButton variant="primary" size="lg" @click="dialogOpen = true">
                打开漫画弹窗
              </AcButton>
            </div>
          </section>

          <!-- SCENE 6: 4 PRESETS x DARK MODE -->
          <section v-else-if="scene === 'themes'" class="rl-scene rl-scene--stack">
            <div class="rl-preset-badge">
              <span>{{ theme === 'dark' ? 'DARK' : 'LIGHT' }}</span>
              <span class="rl-preset-sep">/</span>
              <span>{{ presetLabel }}</span>
            </div>

            <AcPanel halftone="corner" radius="lg" padding="lg" class="rl-card-wide">
              <div class="rl-theme-grid">
                <div class="rl-ctrl-row">
                  <AcButton variant="primary" size="md">主操作</AcButton>
                  <AcButton variant="secondary" size="md" shadow="accent">次操作</AcButton>
                  <AcButton variant="impact" size="md">爆裂</AcButton>
                </div>
                <AcProgress :value="78" tone="primary" striped show-value label="主题响应进度" />
                <div class="rl-ctrl-row rl-ctrl-row--spread">
                  <AcSwitch :model-value="true" label="实时切换" />
                  <AcTag tone="primary">CSS Vars</AcTag>
                  <AcTag tone="secondary">@layer</AcTag>
                </div>
                <AcSpeechBubble tone="default" tail="bottom-start">
                  一套令牌，四套漫画性格。
                </AcSpeechBubble>
              </div>
            </AcPanel>
          </section>

          <!-- SCENE 7: GITHUB FALLBACK CARD (used only if live github capture is unavailable) -->
          <section v-else-if="scene === 'github-fallback'" class="rl-scene rl-scene--stack">
            <AcPanel radius="lg" padding="lg" class="rl-card-wide">
              <div class="rl-repo-card">
                <div class="rl-repo-name">xxxace / ace-comic-ui</div>
                <p class="rl-repo-desc">
                  冷白电青漫画风 · 可组合 · AI-Ready 的 Vue 3.5+ 组件库
                </p>
                <div class="rl-brand-tags">
                  <AcTag tone="primary">60 Components</AcTag>
                  <AcTag tone="secondary">Docs Online</AcTag>
                  <AcTag tone="impact">llms.txt</AcTag>
                </div>
              </div>
            </AcPanel>
          </section>

          <!-- SCENE 8: CTA END CARD (live npm v0.1.0!) -->
          <section v-else class="rl-scene rl-scene--stack">
            <AcPanel halftone="corner" radius="lg" padding="lg" class="rl-card-wide">
              <div class="rl-cta-inner">
                <div class="rl-cta-logo">ace-comic-ui</div>
                <div class="rl-cta-url-box rl-cta-url-box--install">
                  <span class="rl-cta-kicker">npm 一键安装</span>
                  <span class="rl-cta-url">pnpm add ace-comic-ui</span>
                </div>
                <div class="rl-cta-url-box">
                  <span class="rl-cta-kicker">GitHub 仓库</span>
                  <span class="rl-cta-url">github.com/xxxace/ace-comic-ui</span>
                </div>
                <div class="rl-cta-url-box">
                  <span class="rl-cta-kicker">在线文档</span>
                  <span class="rl-cta-url">xxxace.github.io/ace-comic-ui</span>
                </div>
                <div class="rl-cta-tags">
                  <AcTag tone="primary">npm v0.1.0 已上线</AcTag>
                  <AcTag tone="secondary">Vue 3.5+ · TS</AcTag>
                  <AcTag variant="outline">Volar + web-types</AcTag>
                </div>
              </div>
            </AcPanel>
            <AcSpeechBubble tone="secondary" tail="top-start" class="rl-bubble-wide">
              评论区反馈想法，或去 GitHub 点 Star / 提 Issue！
            </AcSpeechBubble>
          </section>
        </main>

        <!-- Safe-zone bottom strip -->
        <footer class="rl-foot">
          <span>Vue 3.5+ · TypeScript · @layer CSS</span>
        </footer>

        <AcDialog
          v-model:open="dialogOpen"
          title="任务完成！"
          description="Teleport 浮层自动继承当前主题与预设"
          variant="impact"
        >
          <p class="rl-dialog-body">当前：{{ theme }} / {{ preset }}</p>
          <template #footer>
            <AcButton variant="ghost" @click="dialogOpen = false">稍后再看</AcButton>
            <AcButton variant="primary" @click="dialogOpen = false">立即体验</AcButton>
          </template>
        </AcDialog>
      </div>

      <!-- Interactive scene picker (hidden when ?record=1) -->
      <nav v-if="!isRecordMode" class="rl-picker" aria-label="Reel scenes">
        <AcButton
          v-for="item in SCENES"
          :key="item"
          size="sm"
          :variant="scene === item ? 'primary' : 'default'"
          @click="setState({ scene: item })"
        >
          {{ item }}
        </AcButton>
        <AcButton
          size="sm"
          variant="secondary"
          @click="theme = theme === 'light' ? 'dark' : 'light'"
        >
          {{ theme }}
        </AcButton>
        <AcButton size="sm" variant="impact" @click="hookBurstRef?.trigger()">Burst</AcButton>
      </nav>
    </div>
  </AcConfigProvider>
</template>

<style scoped>
.rl-provider {
  min-height: 100vh;
}

.rl-viewport {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  background: #05070b;
  padding: 16px;
}

.rl-viewport--record {
  padding: 0;
  gap: 0;
}

.rl-canvas {
  position: relative;
  width: 540px;
  height: 960px;
  overflow: hidden;
  background: var(--ac-color-canvas);
  color: var(--ac-color-ink);
  display: flex;
  flex-direction: column;
  padding: 88px 32px 180px 32px;
  box-sizing: border-box;
  border: var(--ac-border-width-none) solid transparent;
}

.rl-bg-lines {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
}

.rl-top,
.rl-head,
.rl-stage,
.rl-foot {
  position: relative;
  z-index: 1;
}

.rl-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}

.rl-brand-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border: var(--ac-border-width-default) solid var(--ac-color-border);
  border-radius: var(--ac-radius-pill);
  background: var(--ac-color-surface);
  box-shadow: 2px 2px 0 0 var(--ac-color-shadow);
  font-size: 13px;
  font-weight: 800;
  letter-spacing: -0.01em;
}

.rl-brand-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--ac-color-primary);
  border: 1.5px solid var(--ac-color-border);
}

.rl-counter {
  font-family: var(--ac-font-family-mono);
  font-variant-numeric: tabular-nums;
  font-size: 13px;
  font-weight: 700;
  color: var(--ac-color-ink-muted);
}

.rl-head {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 8px;
  margin-bottom: 22px;
}

.rl-cover-kicker {
  display: inline-flex;
  padding: 4px 12px;
  border-radius: var(--ac-radius-pill);
  border: var(--ac-border-width-default) solid var(--ac-color-border);
  background: var(--ac-color-secondary);
  color: var(--ac-color-on-secondary);
  font-size: 13px;
  font-weight: 900;
  box-shadow: 2px 2px 0 0 var(--ac-color-shadow);
}

.rl-headline {
  margin: 0;
  font-family: var(--ac-font-family-display);
  font-size: 31px;
  line-height: 1.15;
  font-weight: 900;
  letter-spacing: -0.02em;
  color: var(--ac-color-ink);
}

.rl-headline--xl {
  font-size: 42px;
}

.rl-subline {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: var(--ac-color-ink-muted);
}

.rl-stage {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  width: 100%;
}

.rl-scene {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.rl-scene--center {
  justify-content: center;
  gap: 56px;
}

.rl-hook-wrap {
  padding: 76px 24px 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  transform: scale(1.3);
}

.rl-hook-btn {
  min-width: 168px;
  font-size: 19px;
  font-weight: 900;
}

.rl-hook-chips {
  position: relative;
  z-index: 2;
  margin-top: 24px;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
}

.rl-brand-tags,
.rl-tags-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
}

.rl-card-wide {
  width: 100%;
  box-sizing: border-box;
}

.rl-panel-stack {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.rl-panel-center {
  align-items: center;
}

.rl-knob-panel {
  overflow: visible;
}

.rl-knob-row {
  padding-top: 22px;
}

.rl-knob-wrap {
  padding: 20px 18px 0 22px;
}

.rl-brand-hero {
  min-height: 196px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.rl-brand-hero-scale {
  transform: scale(1.26);
  transform-origin: center;
}

.rl-bubble-wide {
  width: 100%;
  max-width: 440px;
  font-size: 16px;
  font-weight: 700;
}

.rl-mini-label {
  font-size: 13px;
  font-weight: 800;
  color: var(--ac-color-ink-muted);
  letter-spacing: 0.02em;
}

.rl-zoom-md {
  transform: scale(1.06);
  transform-origin: center;
  padding: 12px 4px;
}

.rl-tear-wrap {
  min-height: 132px;
  padding: 6px 0;
}

.rl-ctrl-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.rl-ctrl-row--center {
  justify-content: center;
  margin-top: 14px;
}

.rl-ctrl-row--spread {
  justify-content: space-around;
}

.rl-ctrl-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
}

.rl-result-inner {
  min-height: 268px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.rl-spinner-wrap {
  padding: 28px 0;
  transform: scale(1.25);
}

.rl-bubble-stack {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 8px 4px;
}

.rl-dialog-preview {
  display: flex;
  justify-content: center;
}

.rl-dialog-body {
  margin: 0;
  font-size: 15px;
}

.rl-preset-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 18px;
  border-radius: var(--ac-radius-pill);
  border: var(--ac-border-width-strong) solid var(--ac-color-border);
  background: var(--ac-color-primary);
  color: var(--ac-color-on-primary);
  box-shadow: 3px 3px 0 0 var(--ac-color-shadow);
  font-size: 16px;
  font-weight: 900;
}

.rl-preset-sep {
  opacity: 0.7;
}

.rl-theme-grid {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.rl-repo-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 16px;
  padding: 16px 8px;
}

.rl-repo-name {
  font-family: var(--ac-font-family-mono);
  font-size: 24px;
  font-weight: 900;
}

.rl-repo-desc {
  margin: 0;
  font-size: 15px;
  color: var(--ac-color-ink-muted);
}

.rl-scene--stack {
  gap: 14px;
}

.rl-cta-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 12px;
  padding: 6px 6px 4px;
}

.rl-cta-logo {
  font-family: var(--ac-font-family-display);
  font-size: 32px;
  line-height: 1.1;
  font-weight: 900;
  letter-spacing: -0.02em;
  color: var(--ac-color-primary);
  margin-bottom: 0;
}

.rl-cta-tags {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-top: 2px;
}

.rl-cta-url-box {
  width: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 10px 14px;
  border: var(--ac-border-width-default) solid var(--ac-color-border);
  border-radius: var(--ac-radius-panel);
  background: var(--ac-color-surface-muted);
}

.rl-cta-url-box--install {
  border-color: var(--ac-color-primary);
  box-shadow: 2px 2px 0 0 var(--ac-color-primary);
}

.rl-cta-kicker {
  font-size: 12px;
  font-weight: 700;
  color: var(--ac-color-ink-muted);
}

.rl-cta-url {
  font-family: var(--ac-font-family-mono);
  font-size: 15px;
  font-weight: 800;
  color: var(--ac-color-ink);
  word-break: break-all;
}

.rl-foot {
  display: flex;
  justify-content: center;
  padding-top: 22px;
  font-size: 12px;
  font-weight: 700;
  color: var(--ac-color-ink-muted);
}

.rl-picker {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  max-width: 720px;
}
</style>

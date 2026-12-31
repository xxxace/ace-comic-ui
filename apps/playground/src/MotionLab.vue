<script setup lang="ts">
import {
  computed,
  nextTick,
  provide,
  ref,
  useTemplateRef,
  watch,
  type InjectionKey,
  type Ref,
  onBeforeUnmount,
} from 'vue'
import {
  AcBadge,
  AcButton,
  AcCard,
  AcConfigProvider,
  AcCountdown,
  AcImpactBurst,
  AcInput,
  AcKnob,
  AcOnomatopoeia,
  AcPanel,
  AcProgress,
  AcResult,
  AcSelect,
  AcSkeleton,
  AcSlideConfirm,
  AcSpinner,
  AcSwitch,
  AcUpload,
  AcVoicePulse,
  type AcImpactBurstExpose,
} from '@ace-comic/ui'

interface MotionLabClock {
  frozenMs: Ref<number | null>
  timeScale: Ref<number>
}

const CLOCK_KEY = Symbol.for('ac-motion-lab-clock') as InjectionKey<MotionLabClock>

const params = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '')
const initTheme = params.get('theme') === 'dark' ? 'dark' : 'light'
const initPreset = (
  ['default', 'crimson', 'cyber', 'mono'].includes(params.get('preset') ?? '')
    ? params.get('preset')
    : 'default'
) as 'default' | 'crimson' | 'cyber' | 'mono'
const initLocale = params.get('locale') === 'en-US' ? 'en-US' : 'zh-CN'
const initMotion = (
  ['full', 'reduced', 'none'].includes(params.get('motion') ?? '') ? params.get('motion') : 'full'
) as 'full' | 'reduced' | 'none'

const theme = ref<'light' | 'dark'>(initTheme)
const preset = ref<'default' | 'crimson' | 'cyber' | 'mono'>(initPreset)
const locale = ref<'zh-CN' | 'en-US'>(initLocale)
const motion = ref<'full' | 'reduced' | 'none'>(initMotion)
const impactFlash = ref(true)
const timeScale = ref(1)
const frozenMs = ref<number | null>(null)
const scrubMs = ref(0)

const knobVal = ref(35)
const cardTorn = ref(false)
const resultKey = ref(0)
const slideConfirmed = ref(false)
const voiceOn = ref(true)
const denseSwitch = ref(true)
const denseSelect = ref('shonen')
const denseInput = ref('')

const presets = ['default', 'crimson', 'cyber', 'mono'] as const
const scales = [
  { label: '1x', value: 1 },
  { label: '0.25x', value: 4 },
  { label: '0.1x', value: 10 },
] as const
const jumpPoints = [0, 33, 95, 220, 420, 620, 940, 1140, 1400] as const

provide(CLOCK_KEY, { frozenMs, timeScale })

const stageRef = useTemplateRef<HTMLElement>('stageRef')
const burstHeroRef = useTemplateRef<AcImpactBurstExpose>('burstHeroRef')
const burstNoSfxRef = useTemplateRef<AcImpactBurstExpose>('burstNoSfxRef')
const burstCircleRef = useTemplateRef<AcImpactBurstExpose>('burstCircleRef')

const heroSfx = computed(() => (locale.value === 'en-US' ? 'BOOM!!' : '咚!!'))
const secondarySfx = computed(() => (locale.value === 'en-US' ? 'DONE!!' : '完成!!'))
const tearSfx = computed(() => (locale.value === 'en-US' ? 'RIP!!' : '咔嚓!!'))

const echoItems = computed(() =>
  locale.value === 'en-US'
    ? [
        { text: 'RUM', scale: 0.56, offsetX: -12, offsetY: 10, rotateDeg: -16, delayMs: 0 },
        { text: 'RUM', scale: 0.72, offsetX: -4, offsetY: 2, rotateDeg: -8, delayMs: 80 },
        { text: 'RUM', scale: 0.9, offsetX: 4, offsetY: -6, rotateDeg: -2, delayMs: 160 },
        {
          text: 'BOOM!!',
          tone: 'impact' as const,
          scale: 1.1,
          offsetX: 12,
          offsetY: -10,
          rotateDeg: 4,
          delayMs: 240,
        },
      ]
    : [
        { text: '轰', scale: 0.58, offsetX: -10, offsetY: 12, rotateDeg: -16, delayMs: 0 },
        { text: '轰', scale: 0.76, offsetX: -2, offsetY: 2, rotateDeg: -8, delayMs: 80 },
        { text: '轰', scale: 0.96, offsetX: 6, offsetY: -6, rotateDeg: -2, delayMs: 160 },
        {
          text: '轰!!',
          tone: 'impact' as const,
          scale: 1.15,
          offsetX: 16,
          offsetY: -8,
          rotateDeg: 4,
          delayMs: 240,
        },
      ],
)

function triggerAll() {
  frozenMs.value = null
  burstHeroRef.value?.trigger()
  burstNoSfxRef.value?.trigger()
  burstCircleRef.value?.trigger()
  knobVal.value = 100
  resultKey.value += 1
  cardTorn.value = true
}

function resetGate2() {
  knobVal.value = 35
  cardTorn.value = false
}

async function seekTo(ms: number) {
  scrubMs.value = ms
  frozenMs.value = ms
  burstHeroRef.value?.trigger()
  burstNoSfxRef.value?.trigger()
  burstCircleRef.value?.trigger()
  await nextTick()
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
  const root = stageRef.value
  if (!root || typeof root.getAnimations !== 'function') return
  const anims = root.getAnimations({ subtree: true })
  const scaledTime = ms * timeScale.value
  for (const anim of anims) {
    anim.pause()
    anim.currentTime = scaledTime
  }
}

async function triggerGate2At(ms: number) {
  scrubMs.value = ms
  frozenMs.value = ms
  knobVal.value = 25
  cardTorn.value = false
  await nextTick()
  knobVal.value = 100
  cardTorn.value = true
  resultKey.value += 1
  await nextTick()
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
  const root = stageRef.value
  if (!root || typeof root.getAnimations !== 'function') return
  const scaledTime = ms * timeScale.value
  for (const anim of root.getAnimations({ subtree: true })) {
    anim.pause()
    anim.currentTime = scaledTime
  }
}

function resumeLive() {
  frozenMs.value = null
  const root = stageRef.value
  if (!root || typeof root.getAnimations !== 'function') return
  for (const anim of root.getAnimations({ subtree: true })) {
    anim.play()
  }
}

watch(scrubMs, (ms) => {
  if (frozenMs.value !== null) {
    void seekTo(ms)
  }
})

type MotionLabWindow = Window & { acMotionLab?: unknown }

if (typeof window !== 'undefined') {
  ;(window as MotionLabWindow).acMotionLab = {
    seekTo,
    triggerGate2At,
    triggerAll,
    setTheme: (t: 'light' | 'dark') => (theme.value = t),
    setPreset: (p: 'default' | 'crimson' | 'cyber' | 'mono') => (preset.value = p),
    setLocale: (l: 'zh-CN' | 'en-US') => (locale.value = l),
    setMotion: (m: 'full' | 'reduced' | 'none') => (motion.value = m),
  }
  onBeforeUnmount(() => {
    delete (window as MotionLabWindow).acMotionLab
  })
}
</script>

<template>
  <AcConfigProvider
    :theme="theme"
    :preset="preset"
    :locale="locale"
    :motion="motion"
    :impact-flash="impactFlash"
    class="ml-shell"
    :style="{ '--ac-fx-time-scale': String(timeScale) }"
  >
    <header class="ml-bar">
      <div class="ml-group">
        <AcButton size="sm" variant="primary" @click="triggerAll">Play All</AcButton>
        <AcButton size="sm" variant="ghost" @click="resetGate2">Reset G2</AcButton>
        <AcButton
          v-for="s in scales"
          :key="s.label"
          size="sm"
          :variant="timeScale === s.value ? 'secondary' : 'default'"
          @click="timeScale = s.value"
        >
          {{ s.label }}
        </AcButton>
        <AcButton size="sm" @click="theme = theme === 'light' ? 'dark' : 'light'">
          {{ theme }}
        </AcButton>
        <AcButton
          v-for="p in presets"
          :key="p"
          size="sm"
          :variant="preset === p ? 'primary' : 'default'"
          @click="preset = p"
        >
          {{ p }}
        </AcButton>
        <AcButton size="sm" @click="locale = locale === 'zh-CN' ? 'en-US' : 'zh-CN'">
          {{ locale }}
        </AcButton>
        <AcButton size="sm" @click="motion = motion === 'full' ? 'none' : 'full'">
          motion: {{ motion }}
        </AcButton>
      </div>

      <div class="ml-group ml-scrub">
        <label class="ml-label">
          <span>t = {{ frozenMs ?? scrubMs }}ms</span>
          <input v-model.number="scrubMs" type="range" min="0" max="1400" step="1" />
        </label>
        <AcButton
          v-for="pt in jumpPoints"
          :key="pt"
          size="sm"
          :variant="frozenMs === pt ? 'impact' : 'default'"
          @click="seekTo(pt)"
        >
          {{ pt }}
        </AcButton>
        <AcButton size="sm" variant="ghost" @click="resumeLive">Resume</AcButton>
      </div>
    </header>

    <main ref="stageRef" class="ml-stage">
      <AcPanel halftone="corner" radius="lg" padding="lg">
        <h2 class="ml-h2">
          Gate 1 — Restrained Manga ImpactBurst & Cloud Morph ({{ theme }} / {{ preset }})
        </h2>
        <div id="ml-gate1-grid" class="ml-grid">
          <div class="ml-cell" data-qa-target="hero-sfx">
            <AcImpactBurst ref="burstHeroRef" tone="impact" :sfx="heroSfx" impact-frame>
              <AcButton variant="primary" size="lg">
                {{ locale === 'en-US' ? 'Confirm Strike' : '必杀确认' }}
              </AcButton>
            </AcImpactBurst>
          </div>

          <div class="ml-cell" data-qa-target="hero-circle">
            <AcImpactBurst ref="burstCircleRef" tone="secondary" shape="circle" :sfx="secondarySfx">
              <div class="ml-circle">
                <svg viewBox="0 0 32 32" width="32" height="32" fill="none" aria-hidden="true">
                  <path
                    d="M6 17L13 24L26 9"
                    stroke="currentColor"
                    stroke-width="4.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </div>
            </AcImpactBurst>
          </div>
        </div>
      </AcPanel>

      <AcPanel radius="lg" padding="lg">
        <h2 class="ml-h2">
          Gate 2 — Signature Archetypes (Knob / Spinner / Result / Card Tear / Button Burst)
        </h2>
        <div class="ml-grid ml-grid--g2">
          <div class="ml-cell ml-cell--sm" data-qa-target="g2-knob">
            <AcKnob
              v-model="knobVal"
              :label="locale === 'en-US' ? 'Rumble Gain' : '轰鸣音量'"
              sfx="auto"
              :size="92"
            />
          </div>

          <div class="ml-cell ml-cell--sm" data-qa-target="g2-spinner-result">
            <div class="ml-pair">
              <AcSpinner
                size="lg"
                :orbit-text="locale === 'en-US' ? 'SPIN' : '转'"
                :label="locale === 'en-US' ? 'Thinking...' : '运算中...'"
              />
              <AcResult
                :key="resultKey"
                status="success"
                fx="hero"
                :sfx="secondarySfx"
                :title="locale === 'en-US' ? 'Completed' : '已完成'"
              />
            </div>
          </div>

          <div class="ml-cell ml-cell--sm" data-qa-target="g2-card-tear">
            <AcCard
              class="ml-card"
              removable
              :torn="cardTorn"
              :sfx="tearSfx"
              :title="locale === 'en-US' ? 'Summer Album' : '夏日相册'"
              :subtitle="
                locale === 'en-US' ? 'Tap Tear to split with Undo' : '撕裂后保留虚线槽与撤销'
              "
              @undo="cardTorn = false"
            >
              <AcButton size="sm" variant="danger" @click="cardTorn = true">
                {{ locale === 'en-US' ? 'Tear Card' : '撕裂移除' }}
              </AcButton>
            </AcCard>
          </div>

          <div class="ml-cell ml-cell--sm" data-qa-target="g2-button">
            <AcButton variant="impact" size="lg" burst>
              {{ locale === 'en-US' ? 'Burst Button' : '爆裂按钮' }}
            </AcButton>
          </div>
        </div>
      </AcPanel>

      <AcPanel radius="lg" padding="lg">
        <h2 class="ml-h2">
          Gate 3 — Wave 2 Feedback + 10-Control Dense-App Stress Test ({{ locale }} / {{ theme }})
        </h2>
        <div class="ml-dense" data-qa-target="g3-dense">
          <div class="ml-dense-row">
            <AcInput
              v-model="denseInput"
              :placeholder="locale === 'en-US' ? 'Filter chapters...' : '筛选章节...'"
            />
            <AcSelect
              v-model="denseSelect"
              :options="[
                { label: locale === 'en-US' ? 'Action' : '热血', value: 'shonen' },
                { label: locale === 'en-US' ? 'Sci-Fi' : '科幻', value: 'scifi' },
              ]"
            />
            <AcSwitch v-model="denseSwitch" :label="locale === 'en-US' ? 'Alerts' : '通知'" />
            <AcBadge value="3" tone="impact">
              <AcButton size="sm">{{ locale === 'en-US' ? 'Inbox' : '收件箱' }}</AcButton>
            </AcBadge>
          </div>
          <div class="ml-dense-row">
            <AcProgress
              :value="76"
              tone="primary"
              striped
              show-value
              :label="locale === 'en-US' ? 'Ink Progress' : '完稿进度'"
            />
            <AcSlideConfirm v-model="slideConfirmed" />
          </div>
          <div class="ml-dense-row ml-dense-row--spread">
            <AcCountdown :initial-seconds="12" />
            <AcVoicePulse v-model="voiceOn" />
            <AcUpload class="ml-upload" />
            <div class="ml-skel">
              <AcSkeleton />
              <AcSkeleton />
            </div>
          </div>
        </div>
      </AcPanel>

      <AcPanel radius="lg" padding="lg">
        <h2 class="ml-h2">Kinetic Onomatopoeia — 12-dir Halo, Slash, Droplets & Arc-Stamp</h2>
        <div class="ml-sfx-row">
          <AcOnomatopoeia :text="heroSfx" tone="ink" size="xl" slash droplets />
          <AcOnomatopoeia :text="secondarySfx" tone="primary" size="lg" slash droplets />
          <AcOnomatopoeia text="BOOM!" tone="impact" size="lg" slash droplets />
          <AcOnomatopoeia mode="arc-stamp" :items="echoItems" />
        </div>
      </AcPanel>
    </main>
  </AcConfigProvider>
</template>

<style scoped>
.ml-shell {
  min-height: 100vh;
  padding: 1.25rem;
  box-sizing: border-box;
  overflow-x: clip;
}

.ml-bar {
  position: sticky;
  top: 0;
  z-index: 40;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  margin-bottom: 1.5rem;
  padding: 0.75rem 1rem;
  border: var(--ac-border-width-default) solid var(--ac-color-border);
  border-radius: var(--ac-radius-panel);
  background: var(--ac-color-surface);
  box-shadow: var(--ac-shadow-hard-offset) var(--ac-shadow-hard-offset) 0 0 var(--ac-color-shadow);
}

.ml-group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
}

.ml-scrub {
  justify-content: flex-start;
}

.ml-label {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-family: var(--ac-font-family-mono);
  font-size: 12px;
  font-weight: 700;
  min-width: 240px;
}

.ml-label input[type='range'] {
  width: 150px;
}

.ml-stage {
  max-width: 1320px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.ml-h2 {
  margin: 0 0 1rem;
  font-size: 0.95rem;
  font-weight: 900;
}

.ml-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.25rem;
}

.ml-cell {
  min-height: 320px;
  display: grid;
  place-items: center;
  padding: 48px 28px;
  border: 1.5px dashed var(--ac-color-border-subtle);
  border-radius: var(--ac-radius-panel);
  overflow: hidden;
  position: relative;
}

.ml-cell--sm {
  min-height: 290px;
}

.ml-pair {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 3rem;
}

.ml-card {
  width: min(100%, 300px);
}

.ml-circle {
  inline-size: 76px;
  block-size: 76px;
  border: var(--ac-border-width-strong) solid var(--ac-color-border);
  border-radius: var(--ac-radius-pill);
  background: var(--ac-color-surface);
  color: var(--ac-color-ink);
  box-shadow: var(--ac-shadow-hard-offset) var(--ac-shadow-hard-offset) 0 0 var(--ac-color-shadow);
  display: grid;
  place-items: center;
}

.ml-sfx-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-around;
  gap: 2.5rem;
  min-height: 140px;
  padding: 1rem;
}

.ml-dense {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.ml-dense-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  align-items: center;
  gap: 1rem;
}

.ml-dense-row--spread {
  grid-template-columns: auto auto 1fr 160px;
}

.ml-upload {
  min-block-size: 96px;
}

.ml-skel {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

@media (max-width: 768px) {
  .ml-dense-row--spread {
    grid-template-columns: 1fr;
  }
}
</style>

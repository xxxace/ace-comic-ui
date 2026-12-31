<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import type { DocsMood } from './AcMoodSwitcher.vue'

defineOptions({ name: 'AcSceneCut' })

export interface AcSceneCutExpose {
  triggerTheme: (dir: 'to-dark' | 'to-light', applyFlip?: () => void) => void
  triggerPreset: (preset: string) => void
  triggerMood: (mood: DocsMood) => void
  cancelAll: () => void
}

interface ThemeCutState {
  seq: number
  dir: 'to-dark' | 'to-light'
  ribbon: boolean
  sfx: string
  sub: string
}

interface PresetCutState {
  seq: number
  preset: string
  sfx: string
  sub: string
}

interface MoodCutState {
  seq: number
  mood: DocsMood
  sfx: string
  sub: string
}

interface ViewTransitionLike {
  ready: Promise<void>
  finished: Promise<void>
  skipTransition: () => void
}

type DocWithVT = Document & {
  startViewTransition?: (cb: () => void | Promise<void>) => ViewTransitionLike
}

const themeCut = ref<ThemeCutState | null>(null)
const presetCut = ref<PresetCutState | null>(null)
const moodCut = ref<MoodCutState | null>(null)
const isLatin = ref(false)

let seq = 0
let themeTimer: ReturnType<typeof setTimeout> | undefined
let presetTimer: ReturnType<typeof setTimeout> | undefined
let moodTimer: ReturnType<typeof setTimeout> | undefined
let activeVT: ViewTransitionLike | null = null
let activeThemeToken = 0

function detectLatin(): boolean {
  return typeof document !== 'undefined' && Boolean(document.documentElement.lang?.startsWith('en'))
}

function isDisabled(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return true
  const m = document.documentElement.dataset.acMotion
  if (m === 'reduced' || m === 'none') return true
  return (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    window.matchMedia('(forced-colors: active)').matches
  )
}

function clearThemeSwitchFlags() {
  if (typeof document === 'undefined') return
  delete document.documentElement.dataset.acThemeSwitching
  delete document.documentElement.dataset.acThemeDir
}

function clearAllTimers() {
  if (themeTimer !== undefined) {
    clearTimeout(themeTimer)
    themeTimer = undefined
  }
  if (presetTimer !== undefined) {
    clearTimeout(presetTimer)
    presetTimer = undefined
  }
  if (moodTimer !== undefined) {
    clearTimeout(moodTimer)
    moodTimer = undefined
  }
}

function cancelAll() {
  activeThemeToken += 1
  if (activeVT) {
    try {
      activeVT.skipTransition()
    } catch {
      // ignore skipped state errors
    }
    activeVT = null
  }
  clearThemeSwitchFlags()
  clearAllTimers()
  themeCut.value = null
  presetCut.value = null
  moodCut.value = null
}

function showThemeStamp(
  dir: 'to-dark' | 'to-light',
  ribbon: boolean,
  en: boolean,
  durationMs = 820,
) {
  if (themeTimer !== undefined) {
    clearTimeout(themeTimer)
    themeTimer = undefined
  }
  seq += 1
  const sfx = dir === 'to-dark' ? (en ? 'SWISH──!' : '唰──!') : en ? 'SNAP!' : '咔嚓!'
  const sub =
    dir === 'to-dark'
      ? en
        ? 'NIGHT CUT · 02'
        : '暗夜切镜 · NIGHT'
      : en
        ? 'DAY BREAK · 01'
        : '破晓还原 · DAY'

  themeCut.value = { seq, dir, ribbon, sfx, sub }
  themeTimer = setTimeout(() => {
    themeCut.value = null
    themeTimer = undefined
  }, durationMs)
}

function triggerTheme(dir: 'to-dark' | 'to-light', applyFlip?: () => void) {
  if (activeVT) {
    try {
      activeVT.skipTransition()
    } catch {
      // ignore
    }
    activeVT = null
  }
  clearThemeSwitchFlags()

  if (isDisabled()) {
    applyFlip?.()
    return
  }

  const en = detectLatin()
  isLatin.value = en
  const token = ++activeThemeToken
  const doc = typeof document !== 'undefined' ? (document as DocWithVT) : undefined

  // Progressive enhancement: real-to-real 14° diagonal manga cut via View Transitions API (zero black mask!)
  if (doc && applyFlip && typeof doc.startViewTransition === 'function') {
    if (themeTimer !== undefined) {
      clearTimeout(themeTimer)
      themeTimer = undefined
    }
    themeCut.value = null
    doc.documentElement.dataset.acThemeDir = dir
    doc.documentElement.dataset.acThemeSwitching = ''

    const vt = doc.startViewTransition(async () => {
      applyFlip()
      await nextTick()
    })
    activeVT = vt

    vt.ready
      .then(() => {
        if (token !== activeThemeToken) return
        const easing = 'cubic-bezier(0.45, 0.05, 0.18, 1)'
        const duration = 480
        const newClip =
          dir === 'to-dark'
            ? [
                'polygon(-20% 0%, -1% 0%, -15% 100%, -34% 100%)',
                'polygon(-20% 0%, 117% 0%, 103% 100%, -34% 100%)',
              ]
            : [
                'polygon(117% 0%, 120% 0%, 134% 100%, 103% 100%)',
                'polygon(-1% 0%, 120% 0%, 134% 100%, -15% 100%)',
              ]
        const oldClip =
          dir === 'to-dark'
            ? [
                'polygon(-0.3% 0%, 120% 0%, 134% 100%, -14.3% 100%)',
                'polygon(117.7% 0%, 120% 0%, 134% 100%, 103.7% 100%)',
              ]
            : [
                'polygon(-20% 0%, 116.3% 0%, 102.3% 100%, -34% 100%)',
                'polygon(-20% 0%, -1.7% 0%, -15.7% 100%, -34% 100%)',
              ]

        doc.documentElement.animate(
          { clipPath: newClip },
          { duration, easing, fill: 'both', pseudoElement: '::view-transition-new(root)' },
        )
        doc.documentElement.animate(
          { clipPath: oldClip },
          { duration, easing, fill: 'both', pseudoElement: '::view-transition-old(root)' },
        )
      })
      .catch(() => {
        // Fallback if transition is aborted mid-flight
      })

    vt.finished
      .catch(() => {
        // ignore abort
      })
      .finally(() => {
        if (token !== activeThemeToken) return
        activeVT = null
        clearThemeSwitchFlags()
        showThemeStamp(dir, false, en, 760)
      })
    return
  }

  // Fallback for browsers without View Transitions or system preference flips: thin slash blade + stamp
  applyFlip?.()
  showThemeStamp(dir, true, en, 840)
}

const PRESET_COPY: Record<string, { zh: [string, string]; en: [string, string] }> = {
  default: { zh: ['电光!', 'NEO MANGA · 电光钴蓝'], en: ['ZAP!', 'NEO MANGA · COBALT'] },
  crimson: { zh: ['轰燃!!', 'CRIMSON · 绯红冲击'], en: ['IGNITE!!', 'CRIMSON · SHONEN'] },
  cyber: { zh: ['接入!', 'CYBER HUD · 赛博青蓝'], en: ['LINK!', 'CYBER HUD · MATRIX'] },
  mono: { zh: ['原稿!', 'G-PEN MONO · 冷墨单色'], en: ['DRAFT!', 'G-PEN MONO · INK'] },
}

function triggerPreset(preset: string) {
  if (isDisabled()) return
  if (presetTimer !== undefined) {
    clearTimeout(presetTimer)
    presetTimer = undefined
  }
  const en = detectLatin()
  isLatin.value = en
  const key = preset in PRESET_COPY ? preset : 'default'
  const pair = PRESET_COPY[key]![en ? 'en' : 'zh']
  seq += 1
  presetCut.value = { seq, preset: key, sfx: pair[0], sub: pair[1] }
  presetTimer = setTimeout(() => {
    presetCut.value = null
    presetTimer = undefined
  }, 950)
}

function triggerMood(mood: DocsMood) {
  if (isDisabled()) return
  if (moodTimer !== undefined) {
    clearTimeout(moodTimer)
    moodTimer = undefined
  }
  const en = detectLatin()
  isLatin.value = en
  const copy =
    mood === 'calm'
      ? en
        ? ['QUIET...', 'CALM MODE']
        : ['静...', '静谧阅读']
      : mood === 'balanced'
        ? en
          ? ['SNAP!', 'BALANCED']
          : ['咔!', '清爽标准']
        : en
          ? ['BOOM!!', 'COMIC MODE']
          : ['咚!! 全开!', '沉浸漫画']
  const dur = mood === 'calm' ? 650 : mood === 'balanced' ? 700 : 950
  seq += 1
  moodCut.value = { seq, mood, sfx: copy[0], sub: copy[1] }
  moodTimer = setTimeout(() => {
    moodCut.value = null
    moodTimer = undefined
  }, dur)
}

function onVisibilityChange() {
  if (typeof document !== 'undefined' && document.hidden) {
    cancelAll()
  }
}

onMounted(() => {
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onVisibilityChange)
  }
})

onBeforeUnmount(() => {
  if (typeof document !== 'undefined') {
    document.removeEventListener('visibilitychange', onVisibilityChange)
  }
  cancelAll()
})

defineExpose<AcSceneCutExpose>({
  triggerTheme,
  triggerPreset,
  triggerMood,
  cancelAll,
})
</script>

<template>
  <div class="ac-scene-cut" aria-hidden="true">
    <!-- 1. Theme Cut Stamp + Fallback Thin Blade (View Transitions handles primary diagonal reveal) -->
    <div
      v-if="themeCut"
      :key="`t-${themeCut.seq}`"
      :class="[
        'ac-scene-cut__wipe',
        `ac-scene-cut__wipe--${themeCut.dir}`,
        isLatin ? 'is-latin' : undefined,
      ]"
    >
      <div v-if="themeCut.ribbon" class="ac-scene-cut__ribbon" />
      <div class="ac-scene-cut__theme-stamp">
        <div class="ac-scene-cut__sfx-stack">
          <span class="ac-scene-cut__sfx-ghost">{{ themeCut.sfx }}</span>
          <span class="ac-scene-cut__sfx-live">{{ themeCut.sfx }}</span>
        </div>
        <span class="ac-scene-cut__badge">{{ themeCut.sub }}</span>
      </div>
    </div>

    <!-- 2. Preset Personality Cut-In (clean top editorial band + bottom rail pinstripe, zero drifting dots) -->
    <div
      v-if="presetCut"
      :key="`p-${presetCut.seq}`"
      :class="[
        'ac-scene-cut__preset',
        `ac-scene-cut__preset--${presetCut.preset}`,
        isLatin ? 'is-latin' : undefined,
      ]"
    >
      <div class="ac-scene-cut__cutin-bar">
        <div class="ac-scene-cut__cutin-tex" />
        <div class="ac-scene-cut__cutin-sash">
          <div class="ac-scene-cut__sfx-stack">
            <span class="ac-scene-cut__sfx-ghost">{{ presetCut.sfx }}</span>
            <span class="ac-scene-cut__sfx-live">{{ presetCut.sfx }}</span>
          </div>
          <span class="ac-scene-cut__badge">{{ presetCut.sub }}</span>
        </div>
        <div class="ac-scene-cut__cutin-runner" />
      </div>
      <div class="ac-scene-cut__rail-bottom" />
    </div>

    <!-- 3. Mood Seal / 4-Corner Hollow Lock-On (transparent center, zero black backdrop) -->
    <div
      v-if="moodCut"
      :key="`m-${moodCut.seq}`"
      :class="[
        'ac-scene-cut__mood',
        `ac-scene-cut__mood--${moodCut.mood}`,
        isLatin ? 'is-latin' : undefined,
      ]"
    >
      <template v-if="moodCut.mood === 'comic'">
        <span class="ac-scene-cut__corner ac-scene-cut__corner--tl" />
        <span class="ac-scene-cut__corner ac-scene-cut__corner--tr" />
        <span class="ac-scene-cut__corner ac-scene-cut__corner--bl" />
        <span class="ac-scene-cut__corner ac-scene-cut__corner--br" />
      </template>
      <div class="ac-scene-cut__seal">
        <div class="ac-scene-cut__sfx-stack">
          <span v-if="moodCut.mood !== 'calm'" class="ac-scene-cut__sfx-ghost">{{
            moodCut.sfx
          }}</span>
          <span class="ac-scene-cut__sfx-live">{{ moodCut.sfx }}</span>
        </div>
        <span class="ac-scene-cut__badge">{{ moodCut.sub }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

defineOptions({ name: 'AcComicStage' })

const props = defineProps<{
  mood: 'calm' | 'balanced' | 'comic'
}>()

type FxKind = 'tap' | 'accent' | 'hero'

interface FxItem {
  id: number
  kind: FxKind
  x: number
  y: number
  rot: number
  variant: number
  combo: number
  scale: number
  sfx?: string
  sfxTilt: number
  sfxDelta: number
  latin: boolean
  sfxLeft: boolean
  sfxBelow: boolean
}

interface StagePuffCircle {
  cx: number
  cy: number
  r: number
  dx: string
  dy: string
  s: string
}

interface ScrollStampItem {
  id: number
  text: string
  tier: 'slow' | 'fast'
  dir: 'down' | 'up'
}

/** Tight asymmetric 6-disc cumulus matching v3 CloudPuff smooth crossfade. */
const PUFF_CIRCLES: readonly StagePuffCircle[] = [
  { cx: 63, cy: 40, r: 16, dx: '-2px', dy: '-6px', s: '1.14' },
  { cx: 47, cy: 49, r: 13.5, dx: '-8px', dy: '-2px', s: '1.16' },
  { cx: 79, cy: 48, r: 13, dx: '8px', dy: '-3px', s: '1.14' },
  { cx: 56, cy: 57, r: 12.5, dx: '-4px', dy: '2px', s: '1.10' },
  { cx: 71, cy: 56, r: 11.5, dx: '5px', dy: '2px', s: '1.10' },
  { cx: 49, cy: 38, r: 7.5, dx: '-7px', dy: '-7px', s: '1.18' },
]

/** Angular vapor variant for `cyber` preset (switched purely via CSS preset). */
const ANGULAR_POLYS: readonly {
  points: string
  dx: string
  dy: string
  s: string
}[] = [
  { points: '62,24 78,35 73,53 52,52 47,34', dx: '-2px', dy: '-6px', s: '1.14' },
  { points: '44,36 58,41 55,60 36,58 33,45', dx: '-8px', dy: '-2px', s: '1.16' },
  { points: '73,34 90,40 89,57 70,59 65,44', dx: '8px', dy: '-3px', s: '1.14' },
  { points: '53,45 70,48 66,67 48,66 45,54', dx: '-4px', dy: '2px', s: '1.10' },
  { points: '66,46 81,50 78,66 62,65 60,54', dx: '5px', dy: '2px', s: '1.10' },
  { points: '44,31 55,33 54,43 43,43 41,36', dx: '-7px', dy: '-7px', s: '1.18' },
]

/** 4 gravity-falling 2-tone cel rubble chips matching CelDebris light vector. */
const HERO_CHIPS = [
  {
    lit: '12,2 22,9 18,21 6,19 2,8',
    shade: '12,2 22,9 18,21 12,13',
    size: 15,
    tx: '-86px',
    ty0: '-14px',
    fall: '112px',
    rot: '-230deg',
    delay: '12ms',
  },
  {
    lit: '3,4 19,2 21,15 8,21',
    shade: '19,2 21,15 8,21 13,11',
    size: 13,
    tx: '94px',
    ty0: '-18px',
    fall: '120px',
    rot: '250deg',
    delay: '20ms',
  },
  {
    lit: '11,2 22,12 13,22 3,13',
    shade: '11,2 22,12 13,22 12,12',
    size: 10,
    tx: '-52px',
    ty0: '6px',
    fall: '104px',
    rot: '-190deg',
    delay: '0ms',
  },
  {
    lit: '11,2 22,12 13,22 3,13',
    shade: '11,2 22,12 13,22 12,12',
    size: 11,
    tx: '64px',
    ty0: '8px',
    fall: '108px',
    rot: '210deg',
    delay: '28ms',
  },
] as const

const HERO_SFX_ZH = ['咚!!', '砰!!', '炸!!'] as const
const HERO_SFX_EN = ['BOOM!', 'POW!', 'BAM!'] as const
const ACCENT_SFX_ZH = ['嗒!', '啪!', '咔!'] as const
const ACCENT_SFX_EN = ['TAP!', 'SNAP!', 'CLICK!'] as const
const SFX_DELTAS = [-2, 8, -5] as const

const MAX_TAPS = 6
const MAX_BURSTS = 3
const TAP_TTL_MS = 420
const ACCENT_TTL_MS = 520
const HERO_TTL_MS = 1260
const COMBO_WINDOW_MS = 520
const COMBO_RADIUS_SQ = 72 * 72
const SCROLL_LINES_THRESHOLD = 1.8
const SCROLL_STAMP_SLOW_THRESHOLD = 2.2
const SCROLL_STAMP_FAST_THRESHOLD = 4.0
const SCROLL_STAMP_COOLDOWN_MS = 520
const SCROLL_IDLE_FADE_MS = 220

const taps = ref<FxItem[]>([])
const bursts = ref<FxItem[]>([])
const scrollLinesOpacity = ref(0)
const scrollLinesDir = ref<'down' | 'up'>('down')
const scrollStamp = ref<ScrollStampItem | null>(null)

let nextId = 1
let accentSeq = 0
let heroSeq = 0
let lastClick = { x: 0, y: 0, ts: -Infinity, count: 0 }
const timers = new Map<number, ReturnType<typeof setTimeout>>()
let scrollRaf: number | undefined
let scrollIdleTimer: ReturnType<typeof setTimeout> | undefined
let scrollStampTimer: ReturnType<typeof setTimeout> | undefined
let lastScrollY = 0
let lastScrollTs = 0
let smoothVelocity = 0
let lastStampTs = -Infinity

const SKIP_SELECTOR =
  'pre, code, input, textarea, select, [contenteditable="true"], [data-ac-fx="off"]'
const HERO_SELECTOR =
  '[data-ac-fx="hero"], .VPButton.brand, .ac-button--impact, .ac-button--primary'
const ACCENT_SELECTOR = 'button, a, [role="button"], [role="tab"], [role="switch"]'

function isEnLocale(): boolean {
  return typeof document !== 'undefined' && Boolean(document.documentElement.lang?.startsWith('en'))
}

function isReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return true
  if (document.documentElement.dataset.acMotion === 'reduced') return true
  if (document.documentElement.dataset.acMotion === 'none') return true
  if (window.matchMedia('(forced-colors: active)').matches) return true
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function computeCombo(x: number, y: number): number {
  const now = performance.now()
  const dx = x - lastClick.x
  const dy = y - lastClick.y
  const within = now - lastClick.ts <= COMBO_WINDOW_MS && dx * dx + dy * dy <= COMBO_RADIUS_SQ
  const count = within ? Math.min(lastClick.count + 1, 5) : 1
  lastClick = { x, y, ts: now, count }
  return count
}

function clearScrollFeedback() {
  scrollLinesOpacity.value = 0
  scrollStamp.value = null
  smoothVelocity = 0
  lastScrollTs = 0
  if (scrollRaf !== undefined && typeof window !== 'undefined') {
    window.cancelAnimationFrame(scrollRaf)
    scrollRaf = undefined
  }
  if (scrollIdleTimer !== undefined) {
    clearTimeout(scrollIdleTimer)
    scrollIdleTimer = undefined
  }
  if (scrollStampTimer !== undefined) {
    clearTimeout(scrollStampTimer)
    scrollStampTimer = undefined
  }
}

function removeById(list: typeof taps, id: number) {
  const idx = list.value.findIndex((i) => i.id === id)
  if (idx !== -1) list.value.splice(idx, 1)
  timers.delete(id)
}

function spawn(kind: FxKind, x: number, y: number) {
  const id = nextId++
  const combo = computeCombo(x, y)
  const en = isEnLocale()
  let rot = ((id * 43) % 44) - 22
  let scale: number
  let sfx: string | undefined
  let sfxTilt = -8
  let sfxDelta = 0

  if (kind === 'tap') {
    scale = 0.94 + (id % 3) * 0.06
    if (combo >= 3) {
      scale = Math.min(1.2, 1.12 + (combo - 3) * 0.04)
      rot += combo * 35
    }
  } else if (kind === 'accent') {
    accentSeq += 1
    rot = ((id * 37) % 40) - 20
    scale = combo >= 2 ? 1.12 : 1
    sfxTilt = ((accentSeq * 7) % 14) - 10
    if (accentSeq % 3 === 0 || combo >= 2) {
      const list = en ? ACCENT_SFX_EN : ACCENT_SFX_ZH
      sfx = list[accentSeq % list.length]
    }
  } else {
    heroSeq += 1
    rot = ((id * 31) % 28) - 14
    scale = combo >= 3 ? Math.min(1.22, 1.14 + (combo - 3) * 0.04) : 1
    const list = en ? HERO_SFX_EN : HERO_SFX_ZH
    sfx = list[heroSeq % list.length]
    sfxDelta = SFX_DELTAS[heroSeq % SFX_DELTAS.length]!
  }

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280
  const sfxLeft = x > vw - (kind === 'hero' ? 170 : 150)
  const sfxBelow = y < (kind === 'hero' ? 130 : 92)

  const item: FxItem = {
    id,
    kind,
    x,
    y,
    rot,
    variant: id % 3,
    combo,
    scale,
    sfx,
    sfxTilt,
    sfxDelta,
    latin: en,
    sfxLeft,
    sfxBelow,
  }

  if (kind === 'tap') {
    if (taps.value.length >= MAX_TAPS) {
      const oldest = taps.value.shift()
      if (oldest) {
        const oldTimer = timers.get(oldest.id)
        if (oldTimer) clearTimeout(oldTimer)
        timers.delete(oldest.id)
      }
    }
    taps.value.push(item)
    const t = setTimeout(() => removeById(taps, id), TAP_TTL_MS)
    timers.set(id, t)
    return
  }

  if (bursts.value.length >= MAX_BURSTS) {
    const oldest = bursts.value.shift()
    if (oldest) {
      const oldTimer = timers.get(oldest.id)
      if (oldTimer) clearTimeout(oldTimer)
      timers.delete(oldest.id)
    }
  }
  bursts.value.push(item)
  const ttl = kind === 'hero' ? HERO_TTL_MS : ACCENT_TTL_MS
  const t = setTimeout(() => removeById(bursts, id), ttl)
  timers.set(id, t)
}

function onPointerDown(event: PointerEvent) {
  if (props.mood === 'calm' || isReducedMotion()) return
  const target = event.target as HTMLElement | null
  if (!target || target.closest(SKIP_SELECTOR)) return
  // AcImpactBurst already renders the full hero blast, clouds, debris, and custom SFX.
  if (target.closest('.ac-impact-burst')) return

  // In balanced mode only honor explicit opt-in hero targets
  if (props.mood === 'balanced') {
    if (target.closest(HERO_SELECTOR)) {
      spawn('accent', event.clientX, event.clientY)
    }
    return
  }

  // Comic immersion mode: semantic energy routing (kira sparkle / G-pen wedges / 5-plane hero punch)
  if (target.closest(HERO_SELECTOR)) {
    spawn('hero', event.clientX, event.clientY)
  } else if (target.closest(ACCENT_SELECTOR)) {
    spawn('accent', event.clientX, event.clientY)
  } else {
    spawn('tap', event.clientX, event.clientY)
  }
}

function sampleScrollVelocity() {
  scrollRaf = undefined
  if (props.mood !== 'comic' || isReducedMotion()) {
    clearScrollFeedback()
    return
  }

  const now = performance.now()
  const y = window.scrollY
  if (lastScrollTs === 0) {
    lastScrollY = y
    lastScrollTs = now
    return
  }

  const dt = Math.max(16, now - lastScrollTs)
  const dy = y - lastScrollY
  const rawVelocity = Math.abs(dy) / dt
  smoothVelocity = smoothVelocity * 0.35 + rawVelocity * 0.65
  lastScrollY = y
  lastScrollTs = now

  if (dy !== 0) {
    scrollLinesDir.value = dy > 0 ? 'down' : 'up'
  }

  if (smoothVelocity > SCROLL_LINES_THRESHOLD) {
    scrollLinesOpacity.value = Math.min(
      0.48,
      0.14 + ((smoothVelocity - SCROLL_LINES_THRESHOLD) / 2.6) * 0.34,
    )
  } else {
    scrollLinesOpacity.value = 0
  }

  if (
    smoothVelocity > SCROLL_STAMP_SLOW_THRESHOLD &&
    now - lastStampTs >= SCROLL_STAMP_COOLDOWN_MS
  ) {
    const tier: 'slow' | 'fast' = smoothVelocity > SCROLL_STAMP_FAST_THRESHOLD ? 'fast' : 'slow'
    const en = isEnLocale()
    const text = tier === 'fast' ? (en ? 'ZOOM!!' : '咻轰!!') : en ? 'ZIP──' : '唰──'
    lastStampTs = now
    if (scrollStampTimer !== undefined) {
      clearTimeout(scrollStampTimer)
    }
    scrollStamp.value = {
      id: nextId++,
      text,
      tier,
      dir: scrollLinesDir.value,
    }
    scrollStampTimer = setTimeout(
      () => {
        scrollStamp.value = null
        scrollStampTimer = undefined
      },
      tier === 'fast' ? 680 : 600,
    )
  }

  if (scrollIdleTimer !== undefined) {
    clearTimeout(scrollIdleTimer)
  }
  scrollIdleTimer = setTimeout(() => {
    scrollLinesOpacity.value = 0
    smoothVelocity = 0
    lastScrollTs = 0
    scrollIdleTimer = undefined
  }, SCROLL_IDLE_FADE_MS)
}

function onScroll() {
  if (props.mood !== 'comic' || isReducedMotion()) {
    if (scrollLinesOpacity.value > 0 || scrollStamp.value !== null) {
      clearScrollFeedback()
    }
    return
  }
  if (scrollRaf === undefined) {
    scrollRaf = window.requestAnimationFrame(sampleScrollVelocity)
  }
}

watch(
  () => props.mood,
  (next) => {
    if (next !== 'comic') {
      clearScrollFeedback()
    }
  },
)

onMounted(() => {
  if (typeof document !== 'undefined') {
    document.addEventListener('pointerdown', onPointerDown, { passive: true })
  }
  if (typeof window !== 'undefined') {
    lastScrollY = window.scrollY
    window.addEventListener('scroll', onScroll, { passive: true })
  }
})

onBeforeUnmount(() => {
  if (typeof document !== 'undefined') {
    document.removeEventListener('pointerdown', onPointerDown)
  }
  if (typeof window !== 'undefined') {
    window.removeEventListener('scroll', onScroll)
  }
  clearScrollFeedback()
  for (const t of timers.values()) clearTimeout(t)
  timers.clear()
})
</script>

<template>
  <div class="ac-comic-stage" aria-hidden="true">
    <!-- Tier 1: Delicate concave manga kira sparkle (3 variants + open broken ripple arcs) -->
    <span
      v-for="item in taps"
      :key="item.id"
      class="ac-stage-tap"
      :style="{
        transform: `translate3d(${item.x}px, ${item.y}px, 0) scale(${item.scale})`,
      }"
    >
      <svg
        class="ac-stage-tap__svg"
        viewBox="0 0 72 72"
        width="64"
        height="64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g :transform="`rotate(${item.rot} 36 36)`">
          <path
            class="ac-stage-tap__arc ac-stage-tap__arc--ne"
            d="M45.2,17.1 Q57.3,21.1 56.9,33.8 Q53.4,23.8 45.2,17.1 Z"
            fill="var(--ac-stage-arc-main)"
          />
          <path
            v-if="item.variant !== 1"
            class="ac-stage-tap__arc ac-stage-tap__arc--sw"
            d="M27.5,53.5 Q16.9,49.9 16.7,38.7 Q19.8,47.7 27.5,53.5 Z"
            fill="var(--ac-stage-arc-sub)"
          />
          <path
            v-else
            class="ac-stage-tap__arc ac-stage-tap__arc--nw"
            d="M15.8,32.4 Q16.7,19.2 29.7,16.5 Q20.0,22.1 15.8,32.4 Z"
            fill="var(--ac-stage-arc-sub)"
          />

          <g v-if="item.variant === 0" class="ac-stage-tap__star">
            <path
              class="ac-stage-tap__curve"
              d="M36,18 C36.4,31.5 39.2,35.6 50.5,36 C39.2,36.4 36.4,40.5 36,54 C35.6,40.5 32.8,36.4 21.5,36 C32.8,35.6 35.6,31.5 36,18 Z"
              fill="var(--ac-stage-tap-star)"
            />
            <path
              class="ac-stage-tap__prism"
              d="M36,16 L39.2,32.8 L56,36 L39.2,39.2 L36,56 L32.8,39.2 L16,36 L32.8,32.8 Z"
              fill="var(--ac-stage-tap-star)"
            />
            <path d="M36,31.8 L38.6,36 L36,40.2 L33.4,36 Z" fill="var(--ac-stage-tap-core)" />
          </g>

          <g v-else-if="item.variant === 1" class="ac-stage-tap__star">
            <path
              d="M31,22 C31.3,32.6 33.6,35.7 42.5,36 C33.6,36.3 31.3,39.4 31,50 C30.7,39.4 28.4,36.3 19.5,36 C28.4,35.7 30.7,32.6 31,22 Z"
              fill="var(--ac-stage-tap-star)"
            />
            <path
              d="M51,14 C51.2,19.4 52.6,20.8 58,21 C52.6,21.2 51.2,22.6 51,28 C50.8,22.6 49.4,21.2 44,21 C49.4,20.8 50.8,19.4 51,14 Z"
              fill="var(--ac-stage-arc-main)"
            />
          </g>

          <g v-else class="ac-stage-tap__star">
            <path
              d="M36,18 C36.4,31.5 39.2,35.6 50.5,36 C39.2,36.4 36.4,40.5 36,54 C35.6,40.5 32.8,36.4 21.5,36 C32.8,35.6 35.6,31.5 36,18 Z"
              fill="none"
              stroke="var(--ac-stage-tap-star)"
              stroke-width="1.9"
              stroke-linejoin="round"
            />
            <circle cx="36" cy="36" r="2.2" fill="var(--ac-stage-arc-main)" />
          </g>

          <circle
            class="ac-stage-tap__dot ac-stage-tap__dot--1"
            cx="22.6"
            cy="21.1"
            r="2.1"
            fill="var(--ac-stage-dot-b)"
          />
          <circle
            class="ac-stage-tap__dot ac-stage-tap__dot--2"
            cx="52.3"
            cy="50.7"
            r="1.8"
            fill="var(--ac-stage-dot-a)"
          />
          <circle
            v-if="item.variant !== 1"
            class="ac-stage-tap__dot ac-stage-tap__dot--3"
            cx="55.4"
            cy="17.2"
            r="1.2"
            fill="var(--ac-stage-ink)"
          />

          <path
            v-if="item.combo >= 3"
            class="ac-stage-tap__combo-arc"
            d="M14,26 Q18,12 32,12"
            stroke="var(--ac-stage-arc-main)"
            stroke-width="1.8"
            stroke-linecap="round"
            fill="none"
          />
        </g>
      </svg>
      <span v-if="item.combo === 3 || item.combo === 5" class="ac-stage-tap__combo">
        ×{{ item.combo }}
      </span>
    </span>

    <!-- Tier 2 (accent) & Tier 3 (hero) bounded pool <= 3 -->
    <span
      v-for="item in bursts"
      :key="item.id"
      :class="['ac-stage-burst', `ac-stage-burst--${item.kind}`]"
      :style="{
        transform: `translate3d(${item.x}px, ${item.y}px, 0) scale(${item.scale})`,
      }"
    >
      <div v-if="item.kind === 'accent'" class="ac-stage-accent">
        <svg
          class="ac-stage-accent__svg"
          viewBox="0 0 116 116"
          width="112"
          height="112"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <g :transform="`rotate(${item.rot} 58 58)`">
            <path
              class="ac-stage-accent__smear"
              d="M60.6,33.1 Q87.8,35.5 82.6,62.3 Q80.8,40.8 60.6,33.1 Z"
              fill="var(--ac-stage-arc-main)"
            />
            <path
              class="ac-stage-accent__smear ac-stage-accent__smear--sub"
              d="M51.0,86.1 Q32.0,83.2 29.6,64.0 Q36.0,79.3 51.0,86.1 Z"
              fill="var(--ac-stage-ink)"
            />
            <g class="ac-stage-accent__wedges">
              <path d="M69.7,43.0 L77.5,38.9 L90.0,17.0 L71.8,34.5 Z" fill="var(--ac-stage-ink)" />
              <path
                d="M44.6,72.9 L36.7,76.5 L24.5,95.2 L41.9,81.2 Z"
                fill="var(--ac-stage-primary)"
              />
              <path
                d="M44.6,46.0 L41.3,39.2 L23.8,27.2 L37.5,43.4 Z"
                fill="var(--ac-stage-secondary)"
              />
              <path d="M71.7,71.2 L74.2,77.2 L88.9,87.9 L77.8,73.5 Z" fill="var(--ac-stage-ink)" />
              <path
                d="M55.7,36.1 L57.1,29.9 L53.6,16.2 L53.1,30.4 Z"
                fill="var(--ac-stage-primary)"
              />
              <path d="M81.9,56.3 L87.1,57.8 L98.9,55.1 L86.8,54.2 Z" fill="var(--ac-stage-ink)" />
              <path
                d="M35.0,58.8 L30.0,57.3 L19.0,59.4 L30.1,60.7 Z"
                fill="var(--ac-stage-secondary)"
              />
            </g>
            <circle
              class="ac-stage-accent__dot ac-stage-accent__dot--1"
              cx="89.5"
              cy="45.3"
              r="2.8"
              fill="var(--ac-stage-ink)"
            />
            <circle
              class="ac-stage-accent__dot ac-stage-accent__dot--2"
              cx="63.2"
              cy="87.5"
              r="2.5"
              fill="var(--ac-stage-primary)"
            />
            <circle
              class="ac-stage-accent__dot ac-stage-accent__dot--3"
              cx="27.9"
              cy="47.1"
              r="3.2"
              fill="none"
              stroke="var(--ac-stage-secondary)"
              stroke-width="2"
            />
          </g>
        </svg>
        <span
          v-if="item.sfx"
          :class="[
            'ac-stage-accent__sfx',
            item.latin ? 'is-latin' : undefined,
            item.sfxLeft ? 'is-sfx-left' : undefined,
            item.sfxBelow ? 'is-sfx-below' : undefined,
          ]"
          :style="{ '--ac-micro-rot': `${item.sfxTilt}deg` }"
        >
          {{ item.sfx
          }}<small v-if="item.combo >= 3" class="ac-stage-combo-sup">×{{ item.combo }}</small>
        </span>
      </div>

      <div v-else class="ac-stage-hero">
        <svg
          class="ac-stage-hero__star"
          viewBox="0 0 220 220"
          width="220"
          height="220"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <g :transform="`rotate(${item.rot} 110 110)`">
            <g class="ac-stage-hero__flicks" fill="var(--ac-stage-flick)">
              <polygon points="47.9,69.7 46.6,71.9 21.0,54.4" />
              <polygon points="95.5,36.4 93.3,36.9 88.4,8.3" />
              <polygon points="143.1,44.9 140.9,43.9 156.5,14.7" />
              <polygon points="182.6,87.6 181.9,85.5 209.9,77.6" />
              <polygon points="174.7,145.9 175.9,143.6 203.6,159.8" />
              <polygon points="127.1,183.0 129.2,182.5 135.2,210.9" />
              <polygon points="70.3,171.3 72.3,172.5 54.4,199.0" />
              <polygon points="36.4,124.5 36.9,126.7 8.3,131.6" />
            </g>
            <path
              class="ac-stage-hero__layer ac-stage-hero__layer--outer"
              d="M207.7,117.5 L141.1,119.7 L155.8,141.1 L134.3,136.6 L143.6,179.7 L117.5,145.4 L102.9,210.1 L100.5,141.6 L72.9,166.1 L84.6,132.9 L57.4,135.1 L75.9,117.8 L20.4,104.3 L76.3,99.5 L68.5,82.5 L88.1,84.3 L72.6,39.2 L103.1,77.2 L116.4,23.0 L120.7,79.0 L148.5,53.4 L136.7,87.7 L160.2,85.7 L142.3,103.5 Z"
              fill="var(--ac-stage-secondary)"
            />
            <path
              class="ac-stage-hero__layer ac-stage-hero__layer--mid"
              d="M191.7,134.9 L134.9,128.1 L143.0,153.6 L119.1,135.5 L113.4,189.0 L103.2,136.9 L84.0,149.8 L86.7,127.2 L36.6,135.2 L79.0,111.6 L65.2,98.2 L86.0,93.3 L61.0,43.4 L100.6,84.4 L107.7,56.7 L117.1,81.3 L155.1,45.2 L133.4,91.6 L161.7,91.3 L140.2,109.1 Z"
              fill="var(--ac-stage-ink)"
            />
            <path
              class="ac-stage-hero__layer ac-stage-hero__layer--inner"
              d="M161.0,134.4 L124.1,127.1 L122.1,145.6 L109.3,131.1 L90.2,154.9 L93.1,126.0 L53.0,128.7 L86.9,109.5 L71.3,90.1 L94.2,93.6 L97.7,74.0 L111.4,87.2 L135.5,59.1 L126.8,94.0 L143.0,97.7 L130.7,112.0 Z"
              fill="var(--ac-stage-impact)"
            />
            <g class="ac-stage-hero__shock" fill="var(--ac-stage-ink)">
              <path
                d="M122.1,53.3 L132.9,55.1 L143.3,59.4 L152.4,66.1 L159.4,75.0 L164.1,85.2 L166.3,96.0 L161.3,86.4 L155.2,78.0 L148.2,70.4 L140.4,63.7 L131.8,57.9 Z"
              />
              <path
                d="M154.1,144.5 L148.4,152.6 L140.9,159.5 L132.0,164.5 L122.1,167.1 L112.0,167.3 L102.2,165.5 L111.9,164.6 L121.1,162.4 L129.9,159.4 L138.4,155.5 L146.6,150.6 Z"
              />
              <path
                d="M55.2,134.4 L50.6,124.8 L48.0,114.3 L47.8,103.5 L50.2,92.9 L54.9,83.1 L61.5,74.7 L57.2,84.2 L54.4,94.1 L52.8,104.0 L52.3,114.0 L53.0,124.2 Z"
              />
            </g>
          </g>
        </svg>

        <!-- Dual v3 Venn-disc mist puffs (cyber angular + mono hatch) -->
        <svg
          class="ac-stage-hero__puff ac-stage-hero__puff--l"
          viewBox="0 0 128 92"
          aria-hidden="true"
        >
          <g class="ac-stage-puff-solid">
            <g class="ac-stage-puff-rounded">
              <g class="ac-stage-puff-rim">
                <circle
                  v-for="(c, i) in PUFF_CIRCLES"
                  :key="`l-rim-${i}`"
                  :cx="c.cx"
                  :cy="c.cy"
                  :r="c.r"
                />
              </g>
              <g class="ac-stage-puff-outline">
                <circle
                  v-for="(c, i) in PUFF_CIRCLES"
                  :key="`l-out-${i}`"
                  :cx="c.cx"
                  :cy="c.cy"
                  :r="c.r"
                />
              </g>
              <g class="ac-stage-puff-core">
                <circle
                  v-for="(c, i) in PUFF_CIRCLES"
                  :key="`l-cor-${i}`"
                  :cx="c.cx"
                  :cy="c.cy"
                  :r="c.r"
                />
              </g>
              <g
                class="ac-stage-puff-hatch"
                stroke="var(--ac-color-ink-muted)"
                stroke-width="1.1"
                stroke-linecap="round"
                opacity="0.55"
              >
                <line x1="50" y1="61" x2="55" y2="56" />
                <line x1="55" y1="63" x2="61" y2="57" />
                <line x1="61" y1="63" x2="67" y2="57" />
                <line x1="67" y1="62" x2="73" y2="56" />
              </g>
            </g>
            <g class="ac-stage-puff-angular">
              <g class="ac-stage-puff-rim">
                <polygon v-for="(p, i) in ANGULAR_POLYS" :key="`la-rim-${i}`" :points="p.points" />
              </g>
              <g class="ac-stage-puff-outline">
                <polygon v-for="(p, i) in ANGULAR_POLYS" :key="`la-out-${i}`" :points="p.points" />
              </g>
              <g class="ac-stage-puff-core">
                <polygon v-for="(p, i) in ANGULAR_POLYS" :key="`la-cor-${i}`" :points="p.points" />
              </g>
            </g>
          </g>
          <g class="ac-stage-puff-rings">
            <g class="ac-stage-puff-rounded">
              <circle
                v-for="(c, i) in PUFF_CIRCLES"
                :key="`l-ring-${i}`"
                class="ac-stage-puff-ring"
                :cx="c.cx"
                :cy="c.cy"
                :r="c.r"
                :style="{ '--ac-ring-dx': c.dx, '--ac-ring-dy': c.dy, '--ac-ring-s': c.s }"
              />
            </g>
            <g class="ac-stage-puff-angular">
              <polygon
                v-for="(p, i) in ANGULAR_POLYS"
                :key="`la-ring-${i}`"
                class="ac-stage-puff-ring"
                :points="p.points"
                :style="{ '--ac-ring-dx': p.dx, '--ac-ring-dy': p.dy, '--ac-ring-s': p.s }"
              />
            </g>
          </g>
        </svg>

        <svg
          class="ac-stage-hero__puff ac-stage-hero__puff--r"
          viewBox="0 0 128 92"
          aria-hidden="true"
        >
          <g transform="translate(128,0) scale(-1,1)">
            <g class="ac-stage-puff-solid">
              <g class="ac-stage-puff-rounded">
                <g class="ac-stage-puff-rim">
                  <circle
                    v-for="(c, i) in PUFF_CIRCLES"
                    :key="`r-rim-${i}`"
                    :cx="c.cx"
                    :cy="c.cy"
                    :r="c.r"
                  />
                </g>
                <g class="ac-stage-puff-outline">
                  <circle
                    v-for="(c, i) in PUFF_CIRCLES"
                    :key="`r-out-${i}`"
                    :cx="c.cx"
                    :cy="c.cy"
                    :r="c.r"
                  />
                </g>
                <g class="ac-stage-puff-core">
                  <circle
                    v-for="(c, i) in PUFF_CIRCLES"
                    :key="`r-cor-${i}`"
                    :cx="c.cx"
                    :cy="c.cy"
                    :r="c.r"
                  />
                </g>
                <g
                  class="ac-stage-puff-hatch"
                  stroke="var(--ac-color-ink-muted)"
                  stroke-width="1.1"
                  stroke-linecap="round"
                  opacity="0.55"
                >
                  <line x1="50" y1="61" x2="55" y2="56" />
                  <line x1="55" y1="63" x2="61" y2="57" />
                  <line x1="61" y1="63" x2="67" y2="57" />
                  <line x1="67" y1="62" x2="73" y2="56" />
                </g>
              </g>
              <g class="ac-stage-puff-angular">
                <g class="ac-stage-puff-rim">
                  <polygon
                    v-for="(p, i) in ANGULAR_POLYS"
                    :key="`ra-rim-${i}`"
                    :points="p.points"
                  />
                </g>
                <g class="ac-stage-puff-outline">
                  <polygon
                    v-for="(p, i) in ANGULAR_POLYS"
                    :key="`ra-out-${i}`"
                    :points="p.points"
                  />
                </g>
                <g class="ac-stage-puff-core">
                  <polygon
                    v-for="(p, i) in ANGULAR_POLYS"
                    :key="`ra-cor-${i}`"
                    :points="p.points"
                  />
                </g>
              </g>
            </g>
            <g class="ac-stage-puff-rings">
              <g class="ac-stage-puff-rounded">
                <circle
                  v-for="(c, i) in PUFF_CIRCLES"
                  :key="`r-ring-${i}`"
                  class="ac-stage-puff-ring"
                  :cx="c.cx"
                  :cy="c.cy"
                  :r="c.r"
                  :style="{ '--ac-ring-dx': c.dx, '--ac-ring-dy': c.dy, '--ac-ring-s': c.s }"
                />
              </g>
              <g class="ac-stage-puff-angular">
                <polygon
                  v-for="(p, i) in ANGULAR_POLYS"
                  :key="`ra-ring-${i}`"
                  class="ac-stage-puff-ring"
                  :points="p.points"
                  :style="{ '--ac-ring-dx': p.dx, '--ac-ring-dy': p.dy, '--ac-ring-s': p.s }"
                />
              </g>
            </g>
          </g>
        </svg>

        <!-- 4 gravity-falling 2-tone cel rubble chips -->
        <span
          v-for="(c, i) in HERO_CHIPS"
          :key="`chip-${i}`"
          class="ac-stage-chip"
          :style="{
            '--ac-tx': c.tx,
            '--ac-ty0': c.ty0,
            '--ac-fall': c.fall,
            '--ac-rot': c.rot,
            '--ac-delay': c.delay,
          }"
        >
          <svg class="ac-stage-chip__y" :width="c.size" :height="c.size" viewBox="0 0 24 24">
            <polygon
              :points="c.lit"
              fill="var(--ac-color-fx-debris-lit)"
              stroke="var(--ac-color-fx-debris-stroke)"
              stroke-width="2.2"
              stroke-linejoin="round"
            />
            <polygon :points="c.shade" fill="var(--ac-color-fx-debris-shade)" />
          </svg>
        </span>

        <!-- Rotating twin-layer charcoal-fading hero SFX -->
        <span
          v-if="item.sfx"
          :class="[
            'ac-stage-hero__sfx',
            item.latin ? 'is-latin' : undefined,
            item.sfxBelow ? 'is-sfx-below' : undefined,
            { 'is-combo-max': item.combo >= 5 },
          ]"
          :style="{ '--ac-sfx-delta': `${item.sfxDelta}deg` }"
        >
          <span class="ac-stage-hero__sfx-ghost">{{ item.sfx
          }}<small v-if="item.combo >= 3" class="ac-stage-combo-sup">×{{ item.combo }}</small></span>
          <span class="ac-stage-hero__sfx-live">{{ item.sfx
          }}<small v-if="item.combo >= 3" class="ac-stage-combo-sup">×{{ item.combo }}</small></span>
        </span>
      </div>
    </span>

    <!-- Passive scroll-wheel velocity edge G-pen speed-line strips (comic mood only) -->
    <div
      class="ac-stage-speedrail ac-stage-speedrail--start"
      :class="`is-${scrollLinesDir}`"
      :style="{ opacity: scrollLinesOpacity }"
    >
      <svg viewBox="0 0 32 800" preserveAspectRatio="none" width="32" height="100%" fill="none">
        <polygon points="3,0 5,0 4,290" fill="var(--ac-stage-ink)" />
        <polygon points="9,120 11,120 10,560" fill="var(--ac-stage-ink)" />
        <polygon points="15,40 16.5,40 15.5,380" fill="var(--ac-stage-primary)" />
        <polygon points="6,410 8,410 7,800" fill="var(--ac-stage-ink)" />
        <polygon points="21,260 22.5,260 21.5,700" fill="var(--ac-stage-ink)" />
        <polygon points="26,0 27,0 26.5,220" fill="var(--ac-stage-secondary)" />
      </svg>
    </div>
    <div
      class="ac-stage-speedrail ac-stage-speedrail--end"
      :class="`is-${scrollLinesDir}`"
      :style="{ opacity: scrollLinesOpacity }"
    >
      <svg viewBox="0 0 32 800" preserveAspectRatio="none" width="32" height="100%" fill="none">
        <polygon points="27,0 29,0 28,310" fill="var(--ac-stage-ink)" />
        <polygon points="21,150 23,150 22,590" fill="var(--ac-stage-ink)" />
        <polygon points="15.5,30 17,30 16,360" fill="var(--ac-stage-primary)" />
        <polygon points="24,420 26,420 25,800" fill="var(--ac-stage-ink)" />
        <polygon points="9.5,240 11,240 10,690" fill="var(--ac-stage-ink)" />
        <polygon points="5,0 6,0 5.5,230" fill="var(--ac-stage-secondary)" />
      </svg>
    </div>

    <!-- Single bounded viewport-edge rail stamp (never blocks reading column) -->
    <div
      v-if="scrollStamp"
      :key="scrollStamp.id"
      class="ac-stage-scroll-stamp"
      :class="[`ac-stage-scroll-stamp--${scrollStamp.tier}`, `is-${scrollStamp.dir}`]"
    >
      <span class="ac-stage-scroll-stamp__ghost">{{ scrollStamp.text }}</span>
      <span class="ac-stage-scroll-stamp__live">{{ scrollStamp.text }}</span>
    </div>
  </div>
</template>

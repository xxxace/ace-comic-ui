<script setup lang="ts">
import { computed } from 'vue'

defineOptions({ name: 'AcFxStarburst' })

const {
  shape = 'pill',
  flyingDashes = true,
  tone = 'impact',
  seed = 7,
} = defineProps<{
  shape?: 'pill' | 'circle'
  flyingDashes?: boolean
  tone?: 'impact' | 'primary' | 'secondary' | 'ink' | 'result'
  seed?: number
}>()

// Deterministic SSR-safe PRNG so spike angles never jitter across hydration/re-renders.
function rng(salt: number): number {
  const x = Math.sin((seed + 13.7) * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}

interface BuildBurstOptions {
  cx: number
  cy: number
  rxOuter: number
  ryOuter: number
  rxInner: number
  ryInner: number
  spikes: number
  angleOffset: number
  salt: number
  outerJitter: number
  innerJitter: number
  needleEvery?: number
  needleBoost?: number
}

function buildSpikePath(opts: BuildBurstOptions): string {
  const {
    cx,
    cy,
    rxOuter,
    ryOuter,
    rxInner,
    ryInner,
    spikes,
    angleOffset,
    salt,
    outerJitter,
    innerJitter,
    needleEvery = 3,
    needleBoost = 1.24,
  } = opts
  const total = spikes * 2
  const parts: string[] = []
  for (let i = 0; i < total; i += 1) {
    const isOuter = i % 2 === 0
    const baseAngle = (i / total) * Math.PI * 2 + angleOffset
    const angleNoise =
      (rng(salt + i * 3.1) - 0.5) * ((Math.PI * 2) / total) * (isOuter ? 0.2 : 0.26)
    const a = baseAngle + angleNoise
    if (isOuter) {
      const spikeIdx = i / 2
      const isNeedle = spikeIdx % needleEvery === 0
      const isStubby = !isNeedle && spikeIdx % 2 === 1
      const baseMul = isNeedle ? needleBoost : isStubby ? 0.72 : 0.96
      const rMul = baseMul + (rng(salt + i * 7.3) - 0.5) * outerJitter
      const x = (cx + Math.cos(a) * rxOuter * rMul).toFixed(1)
      const y = (cy + Math.sin(a) * ryOuter * rMul).toFixed(1)
      parts.push(`${i === 0 ? 'M' : 'L'}${x},${y}`)
    } else {
      const rMul = 1 + (rng(salt + i * 5.9) - 0.5) * innerJitter
      const x = (cx + Math.cos(a) * rxInner * rMul).toFixed(1)
      const y = (cy + Math.sin(a) * ryInner * rMul).toFixed(1)
      parts.push(`L${x},${y}`)
    }
  }
  parts.push('Z')
  return parts.join(' ')
}

/**
 * Clean sparse G-pen action ticks outside the main burst silhouette (manga panel restraint).
 */
function buildFlickLines(
  cx: number,
  cy: number,
  count: number,
  rStartX: number,
  rStartY: number,
  rEndX: number,
  rEndY: number,
  salt: number,
): string[] {
  const lines: string[] = []
  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * Math.PI * 2 + 0.12 + (rng(salt + i * 4.7) - 0.5) * 0.18
    const startMul = 0.94 + rng(salt + i * 2.3) * 0.14
    const endMul = 0.92 + rng(salt + i * 6.1) * 0.18
    const spread = 0.008 + rng(salt + i * 9.7) * 0.006
    const x0 = (cx + Math.cos(a) * rStartX * startMul).toFixed(1)
    const y0 = (cy + Math.sin(a) * rStartY * startMul).toFixed(1)
    const x1 = (cx + Math.cos(a - spread) * rEndX * endMul).toFixed(1)
    const y1 = (cy + Math.sin(a - spread) * rEndY * endMul).toFixed(1)
    const x2 = (cx + Math.cos(a + spread) * rEndX * endMul).toFixed(1)
    const y2 = (cy + Math.sin(a + spread) * rEndY * endMul).toFixed(1)
    lines.push(`${x0},${y0} ${x1},${y1} ${x2},${y2}`)
  }
  return lines
}

/**
 * 3 crisp tapered pressure-wave crescent arcs (restrained graphic pulse, zero hula-hoop/clutter).
 */
function buildShockArcs(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  thickness: number,
  segments: number,
  salt: number,
): string[] {
  const arcs: string[] = []
  const step = (Math.PI * 2) / segments
  for (let i = 0; i < segments; i += 1) {
    const start = i * step + 0.25 + rng(salt + i * 2.7) * 0.25
    const span = step * (0.34 + rng(salt + i * 5.1) * 0.18)
    const steps = 6
    const outerPts: string[] = []
    const innerPts: string[] = []
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps
      const a = start + span * t
      const half = thickness * 0.5 * Math.sin(t * Math.PI)
      outerPts.push(
        `${(cx + Math.cos(a) * (rx + half)).toFixed(1)},${(cy + Math.sin(a) * (ry + half * 0.85)).toFixed(1)}`,
      )
      innerPts.unshift(
        `${(cx + Math.cos(a) * (rx - half)).toFixed(1)},${(cy + Math.sin(a) * (ry - half * 0.85)).toFixed(1)}`,
      )
    }
    arcs.push(`M${outerPts.join(' L')} L${innerPts.join(' L')} Z`)
  }
  return arcs
}

const isPill = computed(() => shape === 'pill')
const viewBox = computed(() => (isPill.value ? '0 0 600 340' : '0 0 460 460'))

const geometry = computed(() => {
  const cx = isPill.value ? 300 : 230
  const cy = isPill.value ? 170 : 230

  // Restrained, high-contrast manga burst: fewer, sharper, deliberately spaced wedges with clear paper valleys.
  const outer = buildSpikePath({
    cx,
    cy,
    rxOuter: isPill.value ? 236 : 172,
    ryOuter: isPill.value ? 132 : 172,
    rxInner: isPill.value ? 104 : 78,
    ryInner: isPill.value ? 50 : 78,
    spikes: 14,
    angleOffset: 0.08,
    salt: 11,
    outerJitter: 0.28,
    innerJitter: 0.16,
    needleEvery: 3,
    needleBoost: 1.24,
  })

  const mid = buildSpikePath({
    cx,
    cy,
    rxOuter: isPill.value ? 214 : 156,
    ryOuter: isPill.value ? 118 : 156,
    rxInner: isPill.value ? 86 : 66,
    ryInner: isPill.value ? 42 : 66,
    spikes: 11,
    angleOffset: 0.27,
    salt: 73,
    outerJitter: 0.26,
    innerJitter: 0.16,
    needleEvery: 2,
    needleBoost: 1.18,
  })

  const inner = buildSpikePath({
    cx,
    cy,
    rxOuter: isPill.value ? 156 : 114,
    ryOuter: isPill.value ? 84 : 114,
    rxInner: isPill.value ? 76 : 56,
    ryInner: isPill.value ? 36 : 56,
    spikes: 9,
    angleOffset: 0.42,
    salt: 149,
    outerJitter: 0.24,
    innerJitter: 0.14,
    needleEvery: 3,
    needleBoost: 1.16,
  })

  const shockLead = buildShockArcs(
    cx,
    cy,
    isPill.value ? 130 : 86,
    isPill.value ? 62 : 86,
    isPill.value ? 9 : 8,
    3,
    517,
  )

  const speedLines = buildFlickLines(
    cx,
    cy,
    isPill.value ? 14 : 12,
    isPill.value ? 182 : 132,
    isPill.value ? 98 : 132,
    isPill.value ? 286 : 216,
    isPill.value ? 160 : 216,
    307,
  )

  return {
    outer,
    mid,
    inner,
    shockLead,
    speedLines,
  }
})
</script>

<template>
  <svg
    :class="['ac-fx-starburst', `ac-fx-starburst--${tone}`]"
    :viewBox="viewBox"
    fill="none"
    aria-hidden="true"
    xmlns="http://www.w3.org/2000/svg"
  >
    <!-- Sparse outer G-pen speed flicks (clean paper negative space between lines) -->
    <g v-if="flyingDashes" class="ac-fx-starburst__speedlines" fill="var(--ac-fx-burst-speedline)">
      <polygon v-for="(pts, i) in geometry.speedLines" :key="`sl-${i}`" :points="pts" />
    </g>

    <!-- Layer 1: Secondary/cyan bold accent rays (independent angle offset) -->
    <g class="ac-fx-starburst__layer ac-fx-starburst__layer--outer">
      <path :d="geometry.outer" fill="var(--ac-fx-burst-outer)" />
    </g>

    <!-- Layer 2: Crisp G-pen ink silhouette wedges slicing between accent rays -->
    <g class="ac-fx-starburst__layer ac-fx-starburst__layer--mid">
      <path :d="geometry.mid" fill="var(--ac-fx-burst-mid)" />
    </g>

    <!-- Layer 3: Compact focal impact core (pure vivid tone, zero pinkish whitewash) -->
    <g class="ac-fx-starburst__layer ac-fx-starburst__layer--inner">
      <path :d="geometry.inner" fill="var(--ac-fx-burst-inner)" />
    </g>

    <!-- Single crisp 3-segment pressure crescent expanding on ignition -->
    <g class="ac-fx-starburst__shockwave ac-fx-starburst__shockwave--lead" fill="var(--ac-fx-burst-mid)">
      <path v-for="(d, i) in geometry.shockLead" :key="`slw-${i}`" :d="d" />
    </g>
  </svg>
</template>
<script setup lang="ts">
import { computed } from 'vue'

defineOptions({ name: 'AcFxImpactFrame' })

const {
  active = false,
  scope = 'local',
} = defineProps<{
  active?: boolean
  scope?: 'local' | 'viewport'
}>()

function rng(n: number): number {
  const x = Math.sin((n + 9.3) * 19.71) * 43758.5453
  return x - Math.floor(x)
}

// Restrained 1-frame organic radial snap ticks + broken elliptical halo (zero box-edge clipping, zero corner lightning).
const ticks = computed(() => {
  const cx = 300
  const cy = 170
  const count = 12
  const list: { pts: string; accent: boolean }[] = []
  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * Math.PI * 2 + (rng(i * 2.1) - 0.5) * 0.14
    const innerMul = 0.92 + rng(i * 5.7) * 0.2
    const outerMul = 0.84 + rng(i * 7.3) * 0.34
    const rx0 = 114 * innerMul
    const ry0 = 64 * innerMul
    const rx1 = 192 * outerMul
    const ry1 = 112 * outerMul
    const w = 0.014 + rng(i * 3.9) * 0.012
    const x0 = (cx + Math.cos(a) * rx0).toFixed(1)
    const y0 = (cy + Math.sin(a) * ry0).toFixed(1)
    const x1 = (cx + Math.cos(a - w) * rx1).toFixed(1)
    const y1 = (cy + Math.sin(a - w) * ry1).toFixed(1)
    const x2 = (cx + Math.cos(a + w) * rx1).toFixed(1)
    const y2 = (cy + Math.sin(a + w) * ry1).toFixed(1)
    list.push({ pts: `${x0},${y0} ${x1},${y1} ${x2},${y2}`, accent: i % 4 === 1 })
  }
  return list
})

const snapArcs: readonly string[] = [
  'M216,120 Q296,96 382,118 Q298,106 216,120 Z',
  'M392,216 Q304,244 214,220 Q302,234 392,216 Z',
]
</script>

<template>
  <span
    v-if="active"
    :class="['ac-fx-flash', scope === 'viewport' ? 'ac-fx-flash--viewport' : undefined]"
    aria-hidden="true"
  >
    <svg
      class="ac-fx-flash__svg"
      viewBox="0 0 600 340"
      preserveAspectRatio="xMidYMid meet"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g>
        <polygon
          v-for="(t, i) in ticks"
          :key="`ft-${i}`"
          :class="t.accent ? 'ac-fx-flash__wedge-accent' : 'ac-fx-flash__wedge'"
          :points="t.pts"
        />
      </g>
      <g class="ac-fx-flash__arcs">
        <path v-for="(d, i) in snapArcs" :key="`fa-${i}`" :d="d" />
      </g>
    </svg>
  </span>
</template>
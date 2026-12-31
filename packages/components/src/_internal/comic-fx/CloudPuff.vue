<script setup lang="ts">
import { computed } from 'vue'

defineOptions({ name: 'AcFxCloudPuff' })

const {
  side = 'left',
  size = 'md',
  variant = 'animated',
} = defineProps<{
  side?: 'left' | 'right' | 'center'
  size?: 'sm' | 'md' | 'lg'
  variant?: 'animated' | 'merged' | 'split'
}>()

interface CircleSpec {
  cx: number
  cy: number
  r: number
  /** Gentle Venn-overlap expansion offset (keeps discs softly overlapping like real comic mist). */
  dx: string
  dy: string
  /** Soft uniform expansion as smoke thins out. */
  s: string
}

/**
 * Tight asymmetric 6-disc cumulus inside padded 128x92 viewBox.
 * Smooth crossfade: solid opaque white cumulus -> soft overlapping translucent discs -> smooth fade.
 * Zero spiderweb seam layer, zero gear-stutter keyframes.
 */
const PUFF_CIRCLES: readonly CircleSpec[] = [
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

const rootClass = computed(() => [
  'ac-fx-puff',
  `ac-fx-puff--${side}`,
  `ac-fx-puff--${size}`,
  variant === 'merged' ? 'ac-fx-puff--static-merged' : undefined,
  variant === 'split' ? 'ac-fx-puff--static-split' : undefined,
])
</script>

<template>
  <span :class="rootClass" aria-hidden="true">
    <svg
      class="ac-fx-puff__svg"
      viewBox="0 0 128 92"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g :transform="side === 'right' ? 'translate(128,0) scale(-1,1)' : undefined">
        <!--
          Unified 2-layer zero-dip crossfade (matches Reference Image 7):
          Layer A: solid opaque cumulus (fades as ONE group 48% -> 72%)
          Layer B: soft overlapping translucent grey discs (fades in 44% -> 68%, fades out 68% -> 100%)
        -->
        <g class="ac-fx-puff__solid">
          <g class="ac-fx-puff__rounded">
            <g class="ac-fx-puff__rim">
              <circle v-for="(c, i) in PUFF_CIRCLES" :key="`rim-${i}`" :cx="c.cx" :cy="c.cy" :r="c.r" />
            </g>
            <g class="ac-fx-puff__outline">
              <circle v-for="(c, i) in PUFF_CIRCLES" :key="`out-${i}`" :cx="c.cx" :cy="c.cy" :r="c.r" />
            </g>
            <g class="ac-fx-puff__core">
              <circle v-for="(c, i) in PUFF_CIRCLES" :key="`cor-${i}`" :cx="c.cx" :cy="c.cy" :r="c.r" />
            </g>
            <!-- G-pen cross-hatch crescent visible only in `mono` preset -->
            <g class="ac-fx-puff__hatch" stroke="var(--ac-color-ink-muted)" stroke-width="1.1" stroke-linecap="round" opacity="0.55">
              <line x1="50" y1="61" x2="55" y2="56" />
              <line x1="55" y1="63" x2="61" y2="57" />
              <line x1="61" y1="63" x2="67" y2="57" />
              <line x1="67" y1="62" x2="73" y2="56" />
              <line x1="73" y1="59" x2="78" y2="54" />
            </g>
          </g>

          <g class="ac-fx-puff__angular">
            <g class="ac-fx-puff__rim">
              <polygon v-for="(p, i) in ANGULAR_POLYS" :key="`arim-${i}`" :points="p.points" />
            </g>
            <g class="ac-fx-puff__outline">
              <polygon v-for="(p, i) in ANGULAR_POLYS" :key="`aout-${i}`" :points="p.points" />
            </g>
            <g class="ac-fx-puff__core">
              <polygon v-for="(p, i) in ANGULAR_POLYS" :key="`acor-${i}`" :points="p.points" />
            </g>
          </g>
        </g>

        <!-- Layer B: Soft translucent Venn-overlapping discs drifting slightly outward -->
        <g class="ac-fx-puff__rings">
          <g class="ac-fx-puff__rounded">
            <circle
              v-for="(c, i) in PUFF_CIRCLES"
              :key="`ring-${i}`"
              class="ac-fx-puff__ring"
              :cx="c.cx"
              :cy="c.cy"
              :r="c.r"
              :style="{
                '--ac-ring-dx': c.dx,
                '--ac-ring-dy': c.dy,
                '--ac-ring-s': c.s,
              }"
            />
          </g>
          <g class="ac-fx-puff__angular">
            <polygon
              v-for="(p, i) in ANGULAR_POLYS"
              :key="`aring-${i}`"
              class="ac-fx-puff__ring"
              :points="p.points"
              :style="{
                '--ac-ring-dx': p.dx,
                '--ac-ring-dy': p.dy,
                '--ac-ring-s': p.s,
              }"
            />
          </g>
        </g>
      </g>
    </svg>
  </span>
</template>

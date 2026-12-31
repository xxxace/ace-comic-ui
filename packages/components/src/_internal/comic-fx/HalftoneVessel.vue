<script setup lang="ts">
import { computed } from 'vue'

defineOptions({ name: 'AcFxHalftoneVessel' })

const {
  size = 84,
  tone = 'default',
  dotDensity = 'md',
  shadow = true,
  strong = true,
} = defineProps<{
  size?: number
  tone?: 'default' | 'primary' | 'impact' | 'success' | 'warning' | 'error' | 'info'
  dotDensity?: 'sm' | 'md'
  shadow?: boolean
  strong?: boolean
}>()

interface Dot {
  cx: number
  cy: number
  r: number
}

/**
 * TRUE 45-degree staggered comic halftone dot lattice with radial size taper:
 * heavy dots along bottom-right crescent tapering cleanly down to 0.5px toward center-left.
 * Zero fake uniform CSS mask-image dot grid, zero `<defs>` ID collision.
 */
const dots = computed<Dot[]>(() => {
  const step = dotDensity === 'sm' ? 8.4 : 6.8
  const list: Dot[] = []
  let row = 0
  for (let y = 34; y <= 98; y += step * 0.86) {
    const xOffset = (row % 2) * (step / 2)
    for (let x = 14 + xOffset; x <= 98; x += step) {
      // Distance from bottom-right focal crescent (matches +3/+3 hard shadow light vector)
      const dx = (x - 84) / 72
      const dy = (y - 88) / 62
      const d = Math.hypot(dx, dy)
      if (d > 1.05) continue
      // Strictly inside r=46 circular vessel interior
      if (Math.hypot(x - 50, y - 50) > 45.5) continue
      const r = Number((0.45 + (1 - d) * 2.15).toFixed(2))
      if (r >= 0.5) {
        list.push({ cx: Number(x.toFixed(1)), cy: Number(y.toFixed(1)), r })
      }
    }
    row += 1
  }
  return list
})
</script>

<template>
  <span
    :class="[
      'ac-fx-vessel',
      `ac-fx-vessel--${tone}`,
      shadow ? 'ac-fx-vessel--shadow' : undefined,
      strong ? 'ac-fx-vessel--strong' : undefined,
    ]"
    :style="{ inlineSize: `${size}px`, blockSize: `${size}px` }"
  >
    <!-- Outer overflow:visible slot for starbursts, clouds, arc-stamps & SFX -->
    <slot name="fx" />

    <!-- Inner circular body clips tapering halftone strictly inside border -->
    <span class="ac-fx-vessel__disc">
      <svg
        class="ac-fx-vessel__dots"
        viewBox="0 0 100 100"
        fill="none"
        aria-hidden="true"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle
          v-for="(dot, i) in dots"
          :key="i"
          :cx="dot.cx"
          :cy="dot.cy"
          :r="dot.r"
          fill="var(--ac-color-halftone)"
        />
      </svg>
      <span class="ac-fx-vessel__body">
        <slot />
      </span>
    </span>
  </span>
</template>
<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useLocale, useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import AcFxHalftoneVessel from '../_internal/comic-fx/HalftoneVessel.vue'
import { AcOnomatopoeia } from '../onomatopoeia'
import type { AcSpinnerProps } from './spinner.types'

defineOptions({
  name: 'AcSpinner',
  inheritAttrs: false,
})

function buildCrescentPath(
  startDeg: number,
  endDeg: number,
  radius: number,
  maxWidth: number,
  steps = 16,
): string {
  const outer: string[] = []
  const inner: string[] = []
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps
    const deg = startDeg + (endDeg - startDeg) * t
    const rad = (deg * Math.PI) / 180
    const width = maxWidth * Math.sin(t * t * Math.PI)
    const ro = radius + width * 0.55
    const ri = radius - width * 0.45
    const ox = (80 + ro * Math.cos(rad)).toFixed(1)
    const oy = (80 + ro * Math.sin(rad)).toFixed(1)
    const ix = (80 + ri * Math.cos(rad)).toFixed(1)
    const iy = (80 + ri * Math.sin(rad)).toFixed(1)
    outer.push(`${i === 0 ? 'M' : 'L'} ${ox} ${oy}`)
    inner.unshift(`L ${ix} ${iy}`)
  }
  return `${outer.join(' ')} ${inner.join(' ')} Z`
}

const SPEED_CRESCENT_PRIMARY = buildCrescentPath(-92, -8, 68, 7.5)
const SPEED_CRESCENT_INK = buildCrescentPath(96, 174, 68, 6.5)
const SPEED_CRESCENT_GHOST = buildCrescentPath(10, 62, 72, 4.2)

const ORBIT_ANCHORS = [
  { id: 0, deg: -135, scale: 0.88, tilt: -14, tone: 'ink' as const },
  { id: 1, deg: -45, scale: 1.05, tilt: 12, tone: 'secondary' as const },
  { id: 2, deg: 45, scale: 0.94, tilt: -10, tone: 'ink' as const },
  { id: 3, deg: 135, scale: 1.12, tilt: 16, tone: 'secondary' as const },
]

const props = withDefaults(defineProps<AcSpinnerProps>(), {
  size: 'md',
})

const attrs = useAttrs()
const locale = useLocale()
const ns = useNamespace('spinner')

const vesselSize = computed(() => (props.size === 'sm' ? 28 : props.size === 'lg' ? 84 : 52))

const resolvedOrbitText = computed(() => {
  if (!props.orbitText) return ''
  return props.orbitText === 'auto' ? locale.value.sfx.spin : props.orbitText
})

const showOuterFx = computed(() => props.size !== 'sm')

const orbitSlots = computed(() => {
  const r = Math.round(vesselSize.value * 0.62 + 18)
  return ORBIT_ANCHORS.map((anchor) => {
    const rad = (anchor.deg * Math.PI) / 180
    const echoRad = ((anchor.deg - 16) * Math.PI) / 180
    return {
      ...anchor,
      x: Math.round(Math.cos(rad) * r),
      y: Math.round(Math.sin(rad) * r),
      ex: Math.round(Math.cos(echoRad) * r),
      ey: Math.round(Math.sin(echoRad) * r),
    }
  })
})

const rootAttrs = computed(() =>
  mergePtAttrs(
    {
      class: [
        ns.b(),
        ns.m(props.size),
        ns.is('orbit', showOuterFx.value && Boolean(resolvedOrbitText.value)),
      ],
      role: 'status',
      'aria-label': props.label ?? locale.value.buttonLoading,
    },
    props.pt?.root,
    attrs,
  ),
)
</script>

<template>
  <span v-bind="rootAttrs">
    <span :class="ns.e('ring')" aria-hidden="true" v-bind="props.pt?.ring">
      <AcFxHalftoneVessel
        :size="vesselSize"
        dot-density="sm"
        :shadow="props.size !== 'sm'"
        :strong="props.size !== 'sm'"
      >
        <template v-if="showOuterFx" #fx>
          <svg
            :class="ns.e('speed-arcs')"
            viewBox="0 0 160 160"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path :d="SPEED_CRESCENT_PRIMARY" fill="var(--ac-color-primary)" />
            <path :d="SPEED_CRESCENT_INK" fill="var(--ac-color-ink)" />
            <path :d="SPEED_CRESCENT_GHOST" fill="var(--ac-color-secondary)" opacity="0.45" />
          </svg>
          <span v-if="resolvedOrbitText" :class="ns.e('orbit')">
            <span
              v-for="slot in orbitSlots"
              :key="`echo-${slot.id}`"
              :class="ns.e('orbit-anchor')"
              :style="{ transform: `translate3d(${slot.ex}px, ${slot.ey}px, 0)` }"
            >
              <span :class="ns.e('orbit-counter')">
                <span
                  :class="ns.e('orbit-echo')"
                  :style="{
                    transform: `rotate(${slot.tilt}deg) skewX(-9deg) scale(${slot.scale})`,
                  }"
                >
                  {{ resolvedOrbitText }}
                </span>
              </span>
            </span>
            <span
              v-for="slot in orbitSlots"
              :key="`stamp-${slot.id}`"
              :class="ns.e('orbit-anchor')"
              :style="{ transform: `translate3d(${slot.x}px, ${slot.y}px, 0)` }"
            >
              <span :class="ns.e('orbit-counter')">
                <span
                  :class="ns.e('orbit-glyph')"
                  :style="{ transform: `rotate(${slot.tilt}deg) scale(${slot.scale})` }"
                >
                  <AcOnomatopoeia
                    :text="resolvedOrbitText"
                    :tone="slot.tone"
                    size="sm"
                    :tilted="false"
                    :slash="false"
                    :droplets="false"
                    decorative
                  />
                </span>
              </span>
            </span>
          </span>
        </template>
        <svg
          :class="ns.e('svg')"
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <!-- Base track -->
          <circle cx="50" cy="50" r="32" stroke="var(--ac-color-surface-muted)" stroke-width="7" />
          <!-- Trailing ghost afterimage arcs (baked behind primary arc) -->
          <circle
            cx="50"
            cy="50"
            r="32"
            stroke="var(--ac-color-ink-muted)"
            stroke-width="7"
            stroke-linecap="round"
            stroke-dasharray="76 126"
            opacity="0.22"
            transform="rotate(-262 50 50)"
          />
          <circle
            cx="50"
            cy="50"
            r="32"
            stroke="var(--ac-color-secondary)"
            stroke-width="8"
            stroke-linecap="round"
            stroke-dasharray="76 126"
            opacity="0.36"
            transform="rotate(-244 50 50)"
          />
          <!-- Primary arc (leading head at 12 o'clock) -->
          <circle
            cx="50"
            cy="50"
            r="32"
            stroke="var(--ac-color-primary)"
            stroke-width="9"
            stroke-linecap="round"
            stroke-dasharray="76 126"
            transform="rotate(-226 50 50)"
          />
          <!-- Ink counter-arc -->
          <circle
            cx="50"
            cy="50"
            r="32"
            stroke="var(--ac-color-ink)"
            stroke-width="9"
            stroke-linecap="round"
            stroke-dasharray="52 150"
            stroke-dashoffset="-112"
            transform="rotate(-226 50 50)"
          />
          <!-- Comet head dot -->
          <circle
            cx="50"
            cy="18"
            r="5"
            fill="var(--ac-color-secondary)"
            stroke="var(--ac-color-ink)"
            stroke-width="2.5"
          />
        </svg>
      </AcFxHalftoneVessel>
    </span>
    <span v-if="props.label" :class="ns.e('label')" v-bind="props.pt?.label">
      {{ props.label }}
    </span>
  </span>
</template>

<script setup lang="ts">
import { computed, ref, useAttrs, useTemplateRef } from 'vue'
import { useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import type { AcKnobProps } from './knob.types'

defineOptions({
  name: 'AcKnob',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcKnobProps>(), {
  min: 0,
  max: 100,
  step: 5,
  size: 84,
  disabled: false,
})
const model = defineModel<number>({ default: 30 })
const attrs = useAttrs()
const dialRef = useTemplateRef<HTMLDivElement>('dialRef')
const ns = useNamespace('knob')

const dragging = ref(false)
const ARC_CIRCUMFERENCE = 2 * Math.PI * 40
const ARC_SPAN = ARC_CIRCUMFERENCE * 0.75

const ratio = computed(() => {
  const span = Math.max(1, props.max - props.min)
  return Math.max(0, Math.min(1, (model.value - props.min) / span))
})
const angle = computed(() => -135 + ratio.value * 270)
const isMax = computed(() => ratio.value >= 0.9)
const arcDashOffset = computed(() => ARC_SPAN * (1 - ratio.value))

function clampValue(next: number) {
  const stepped = Math.round((next - props.min) / props.step) * props.step + props.min
  return Math.max(props.min, Math.min(props.max, stepped))
}

function updateFromPointer(e: PointerEvent) {
  const el = dialRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const cx = rect.left + rect.width / 2
  const cy = rect.top + rect.height / 2
  const dx = e.clientX - cx
  const dy = e.clientY - cy
  // Angle in degrees where 0° is top (12 o'clock), clockwise positive
  let deg = (Math.atan2(dx, -dy) * 180) / Math.PI
  // Clamp dead zone at bottom (-180..-135 / 135..180)
  if (deg < -135) deg = deg < -160 ? 135 : -135
  if (deg > 135) deg = 135
  const nextRatio = (deg + 135) / 270
  model.value = clampValue(props.min + nextRatio * (props.max - props.min))
}

function onKeydown(e: KeyboardEvent) {
  if (props.disabled) return
  if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
    e.preventDefault()
    model.value = Math.min(props.max, model.value + props.step)
  } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
    e.preventDefault()
    model.value = Math.max(props.min, model.value - props.step)
  } else if (e.key === 'PageUp') {
    e.preventDefault()
    model.value = Math.min(props.max, model.value + props.step * 4)
  } else if (e.key === 'PageDown') {
    e.preventDefault()
    model.value = Math.max(props.min, model.value - props.step * 4)
  } else if (e.key === 'Home') {
    e.preventDefault()
    model.value = props.min
  } else if (e.key === 'End') {
    e.preventDefault()
    model.value = props.max
  }
}

function onPointerDown(e: PointerEvent) {
  if (props.disabled) return
  dragging.value = true
  const el = e.currentTarget as HTMLElement | null
  el?.setPointerCapture?.(e.pointerId)
  updateFromPointer(e)
}

function onPointerMove(e: PointerEvent) {
  if (!dragging.value || props.disabled) return
  updateFromPointer(e)
}

function onPointerUp(e: PointerEvent) {
  if (!dragging.value) return
  dragging.value = false
  const el = e.currentTarget as HTMLElement | null
  el?.releasePointerCapture?.(e.pointerId)
}

function onWheel(e: WheelEvent) {
  if (props.disabled) return
  e.preventDefault()
  const dir = e.deltaY < 0 ? 1 : -1
  model.value = clampValue(model.value + dir * props.step)
}

const rootAttrs = computed(() =>
  mergePtAttrs({ class: [ns.b(), ns.is('max', isMax.value)] }, props.pt?.root, attrs),
)
</script>

<template>
  <div v-bind="rootAttrs">
    <div
      ref="dialRef"
      :class="[ns.e('dial'), ns.is('dragging', dragging), ns.is('max', isMax)]"
      role="slider"
      :tabindex="props.disabled ? -1 : 0"
      :aria-valuemin="props.min"
      :aria-valuemax="props.max"
      :aria-valuenow="model"
      :aria-disabled="props.disabled ? 'true' : undefined"
      :aria-label="props.label"
      :style="{ inlineSize: `${props.size}px`, blockSize: `${props.size}px` }"
      v-bind="props.pt?.dial"
      @keydown="onKeydown"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
      @wheel="onWheel"
    >
      <svg :class="ns.e('svg')" viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <!-- 270° background track arc -->
        <circle
          cx="50"
          cy="50"
          r="40"
          stroke="var(--ac-color-surface-muted)"
          stroke-width="6"
          stroke-linecap="round"
          :stroke-dasharray="`${ARC_SPAN} ${ARC_CIRCUMFERENCE}`"
          transform="rotate(135 50 50)"
        />
        <!-- Active value arc -->
        <circle
          cx="50"
          cy="50"
          r="40"
          :stroke="isMax ? 'var(--ac-color-impact)' : 'var(--ac-color-primary)'"
          stroke-width="6"
          stroke-linecap="round"
          :stroke-dasharray="`${ARC_SPAN} ${ARC_CIRCUMFERENCE}`"
          :stroke-dashoffset="arcDashOffset"
          transform="rotate(135 50 50)"
        />
        <!-- Perfectly centered rotating needle -->
        <g :transform="`rotate(${angle} 50 50)`">
          <rect
            x="46"
            y="14"
            width="8"
            height="36"
            rx="4"
            :fill="isMax ? 'var(--ac-color-impact)' : 'var(--ac-color-ink)'"
          />
        </g>
        <circle
          cx="50"
          cy="50"
          r="6"
          fill="var(--ac-color-surface)"
          stroke="var(--ac-color-ink)"
          stroke-width="3"
        />
      </svg>
    </div>
    <div :class="ns.e('meta')">
      <span v-if="props.label" :class="ns.e('label')" v-bind="props.pt?.label">{{ props.label }}</span>
      <span :class="ns.e('value')">{{ model }}</span>
    </div>
  </div>
</template>

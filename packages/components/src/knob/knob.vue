<script setup lang="ts">
import { computed, onDeactivated, onScopeDispose, ref, useAttrs, useTemplateRef, watch } from 'vue'
import { useAcConfig, useLocale, useNamespace, useReducedMotion } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import { useMotionPhase } from '../_internal/comic-fx/useMotionPhase'
import AcFxHalftoneVessel from '../_internal/comic-fx/HalftoneVessel.vue'
import AcFxCloudPuff from '../_internal/comic-fx/CloudPuff.vue'
import AcFxCelDebris from '../_internal/comic-fx/CelDebris.vue'
import { AcOnomatopoeia } from '../onomatopoeia'
import type { AcKnobProps } from './knob.types'

defineOptions({
  name: 'AcKnob',
  inheritAttrs: false,
})

const DECAY_POINTER_MS = 1150
const DECAY_KEY_MS = 950
const DECAY_WHEEL_MS = 850

const props = withDefaults(defineProps<AcKnobProps>(), {
  min: 0,
  max: 100,
  step: 5,
  size: 84,
  wheel: false,
  sfx: false,
  disabled: false,
})
const model = defineModel<number>({ default: 30 })
const attrs = useAttrs()
const cfg = useAcConfig()
const locale = useLocale()
const reduced = useReducedMotion()
const dialRef = useTemplateRef<HTMLDivElement>('dialRef')
const ns = useNamespace('knob')

const dragging = ref(false)
const sfxPhase = ref<'idle' | 'interacting' | 'trailing'>('idle')
const sfxSeq = ref(0)
const trailingDurationMs = ref(DECAY_KEY_MS)
let decayTimer: ReturnType<typeof setTimeout> | undefined

const ARC_CIRCUMFERENCE = 2 * Math.PI * 40
const ARC_SPAN = ARC_CIRCUMFERENCE * 0.75

const ratio = computed(() => {
  const span = Math.max(1, props.max - props.min)
  return Math.max(0, Math.min(1, (model.value - props.min) / span))
})
const angle = computed(() => -135 + ratio.value * 270)
const isMax = computed(() => ratio.value >= 0.9)
const arcDashOffset = computed(() => ARC_SPAN * (1 - ratio.value))

const motion = useMotionPhase({
  tier: 'hero',
  disabled: () => props.disabled,
})

const suppressSfx = computed(() => reduced.value || cfg?.mood?.value === 'calm')

const sfxEnabled = computed(
  () => props.sfx === true || props.sfx === 'auto' || typeof props.sfx === 'string',
)
const quietText = computed(() =>
  props.sfx === true || props.sfx === 'auto' ? locale.value.sfx.quiet : '···',
)
const stampGlyph = computed(() => {
  if (typeof props.sfx === 'string' && props.sfx !== 'auto') return props.sfx
  return locale.value.sfx.rumble
})

function clearDecayTimer() {
  if (decayTimer !== undefined) {
    clearTimeout(decayTimer)
    decayTimer = undefined
  }
}

function resetSfx() {
  clearDecayTimer()
  sfxPhase.value = 'idle'
}

function startInteracting() {
  if (!sfxEnabled.value || suppressSfx.value || props.disabled) return
  clearDecayTimer()
  sfxPhase.value = 'interacting'
}

function scheduleDecay(ms: number) {
  if (!sfxEnabled.value || suppressSfx.value || props.disabled) {
    resetSfx()
    return
  }
  clearDecayTimer()
  trailingDurationMs.value = ms
  sfxPhase.value = 'trailing'
  sfxSeq.value += 1
  decayTimer = setTimeout(() => {
    decayTimer = undefined
    sfxPhase.value = 'idle'
  }, ms)
}

watch(isMax, (now, prev) => {
  if (now && !prev) motion.trigger({ userInitiated: sfxPhase.value !== 'idle' })
})

watch([() => props.disabled, suppressSfx], ([isDisabled, isSuppressed]) => {
  if (isDisabled || isSuppressed) {
    dragging.value = false
    resetSfx()
  }
})

onDeactivated(() => {
  dragging.value = false
  resetSfx()
})

onScopeDispose(() => {
  clearDecayTimer()
})

const activeArcCount = computed(() => {
  if (!sfxEnabled.value || suppressSfx.value || sfxPhase.value === 'idle' || ratio.value < 0.25) {
    return 0
  }
  if (ratio.value < 0.5) return 1
  if (ratio.value < 0.72) return 2
  if (ratio.value < 0.9) return 3
  return 4
})

const arcItems = computed(() => {
  if (activeArcCount.value === 0) return []
  const r = props.size / 2 + 16
  const slots = [
    { x: Number((-0.92 * r).toFixed(1)), y: Number((-0.24 * r).toFixed(1)), rot: -26, s: 0.88 },
    { x: Number((-0.72 * r).toFixed(1)), y: Number((-0.78 * r).toFixed(1)), rot: -14, s: 0.94 },
    { x: Number((-0.08 * r).toFixed(1)), y: Number((-1.08 * r).toFixed(1)), rot: -4, s: 1.0 },
    { x: Number((0.72 * r).toFixed(1)), y: Number((-0.86 * r).toFixed(1)), rot: 10, s: 1.06 },
  ]
  return slots.slice(0, activeArcCount.value)
})

const arcContainerKey = computed(() =>
  sfxPhase.value === 'trailing' ? `arc-trailing-${sfxSeq.value}` : 'arc-live',
)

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
  let deg = (Math.atan2(dx, -dy) * 180) / Math.PI
  if (deg < -135) deg = deg < -160 ? 135 : -135
  if (deg > 135) deg = 135
  const nextRatio = (deg + 135) / 270
  model.value = clampValue(props.min + nextRatio * (props.max - props.min))
}

function onKeydown(e: KeyboardEvent) {
  if (props.disabled) return
  let handled = true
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
  } else {
    handled = false
  }
  if (handled) scheduleDecay(DECAY_KEY_MS)
}

function onPointerDown(e: PointerEvent) {
  if (props.disabled) return
  dragging.value = true
  startInteracting()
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
  scheduleDecay(DECAY_POINTER_MS)
}

function onWheel(e: WheelEvent) {
  if (props.disabled || !props.wheel) return
  e.preventDefault()
  const dir = e.deltaY < 0 ? 1 : -1
  model.value = clampValue(model.value + dir * props.step)
  scheduleDecay(DECAY_WHEEL_MS)
}

const rootAttrs = computed(() =>
  mergePtAttrs(
    {
      class: [ns.b(), ns.is('max', isMax.value), ns.is('dragging', dragging.value)],
      'data-sfx-phase': sfxPhase.value,
      ...motion.phaseAttrs.value,
    },
    props.pt?.root,
    attrs,
  ),
)
</script>

<template>
  <div v-bind="rootAttrs">
    <div :class="ns.e('stage')">
      <!-- Subtle quiet hint when idle near minimum; zero rumble stamps on mount -->
      <span
        v-if="sfxEnabled && sfxPhase === 'idle' && ratio < 0.2"
        :class="ns.e('quiet')"
        aria-hidden="true"
      >
        {{ quietText }}
      </span>
      <div
        v-if="arcItems.length"
        :key="arcContainerKey"
        :class="[ns.e('arc-sfx'), ns.is('trailing', sfxPhase === 'trailing'), 'ac-fx-stage']"
        :style="
          sfxPhase === 'trailing' ? { '--ac-knob-decay': `${trailingDurationMs}ms` } : undefined
        "
        aria-hidden="true"
      >
        <span
          v-for="(item, idx) in arcItems"
          :key="idx"
          :class="[ns.e('arc-item'), idx === 3 ? ns.is('impact') : undefined]"
          :style="{
            transform: `translate3d(${item.x}px, ${item.y}px, 0) rotate(${item.rot}deg) scale(${item.s})`,
          }"
        >
          <span :class="ns.e('arc-ghost')" aria-hidden="true">{{ stampGlyph }}</span>
          <AcOnomatopoeia
            :text="stampGlyph"
            :tone="idx === 3 ? 'impact' : 'ink'"
            :size="idx === 3 ? 'lg' : 'md'"
            :slash="false"
            :droplets="false"
            :fade-mode="sfxPhase === 'trailing' ? 'two-stage' : 'none'"
            fade-curve="short"
            :fade-duration-ms="trailingDurationMs"
            decorative
          />
        </span>
      </div>

      <AcFxHalftoneVessel :size="props.size" :tone="isMax ? 'impact' : 'default'">
        <template #fx>
          <div
            v-if="motion.isFxVisible.value"
            :key="`knob-fx-${motion.seq.value}`"
            :class="[ns.e('fx'), 'ac-fx-stage']"
            aria-hidden="true"
          >
            <AcFxCloudPuff :class="ns.e('puff-left')" side="left" size="sm" />
            <AcFxCloudPuff :class="ns.e('puff-right')" side="right" size="sm" />
            <AcFxCelDebris :count="6" plane="back" :seed="19" :spread="0.58" />
            <span v-if="sfxEnabled && !suppressSfx" :class="ns.e('max-sfx')">
              <AcOnomatopoeia
                :text="`${stampGlyph}!!`"
                tone="impact"
                size="lg"
                :slash="false"
                fade-mode="two-stage"
                :fade-duration-ms="1333"
                decorative
              />
            </span>
          </div>
        </template>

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
          v-bind="props.pt?.dial"
          @keydown="onKeydown"
          @pointerdown="onPointerDown"
          @pointermove="onPointerMove"
          @pointerup="onPointerUp"
          @pointercancel="onPointerUp"
          @wheel="onWheel"
        >
          <svg :class="ns.e('svg')" viewBox="0 0 100 100" fill="none" aria-hidden="true">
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
      </AcFxHalftoneVessel>
    </div>
    <div :class="ns.e('meta')">
      <span v-if="props.label" :class="ns.e('label')" v-bind="props.pt?.label">{{
        props.label
      }}</span>
      <span :class="ns.e('value')">{{ model }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useAttrs, useTemplateRef, watch } from 'vue'
import { useAcConfig, useLocale, useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import { useMicroFx } from '../_internal/comic-fx/useMicroFx'
import AcFxCloudPuff from '../_internal/comic-fx/CloudPuff.vue'
import { AcOnomatopoeia } from '../onomatopoeia'
import type { AcSlideConfirmProps } from './slide-confirm.types'

defineOptions({
  name: 'AcSlideConfirm',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcSlideConfirmProps>(), {
  sfx: 'auto',
  disabled: false,
})
const emit = defineEmits<{ confirm: [] }>()
const confirmed = defineModel<boolean>({ default: false })
const attrs = useAttrs()
const cfg = useAcConfig()
const locale = useLocale()
const trackRef = useTemplateRef<HTMLDivElement>('trackRef')
const shellRef = useTemplateRef<HTMLDivElement>('shellRef')
const thumbRef = useTemplateRef<HTMLButtonElement>('thumbRef')

const dragX = ref(0)
const startX = ref<number | null>(null)
const maxSlide = ref(212)
const ns = useNamespace('slide-confirm')
const microFx = useMicroFx({ durationMs: 620, disabled: () => props.disabled })
let ro: ResizeObserver | undefined

function measureMaxSlide() {
  const shell = shellRef.value
  const thumb = thumbRef.value
  if (!shell) {
    maxSlide.value = Math.max(0, (trackRef.value?.clientWidth ?? 260) - 48)
    return
  }
  const style = typeof getComputedStyle === 'function' ? getComputedStyle(shell) : null
  const padL = style ? parseFloat(style.paddingLeft) || 4 : 4
  const padR = style ? parseFloat(style.paddingRight) || 4 : 4
  const thumbW = thumb?.offsetWidth || 36
  const inner = shell.clientWidth || 256
  maxSlide.value = Math.max(0, inner - padL - padR - thumbW)
}

onMounted(() => {
  measureMaxSlide()
  if (typeof ResizeObserver !== 'undefined' && shellRef.value) {
    ro = new ResizeObserver(measureMaxSlide)
    ro.observe(shellRef.value)
  }
})

onBeforeUnmount(() => {
  ro?.disconnect()
  ro = undefined
})

const isRtl = computed(() => {
  if (cfg?.dir.value === 'rtl') return true
  if (trackRef.value && typeof getComputedStyle === 'function') {
    return getComputedStyle(trackRef.value).direction === 'rtl'
  }
  return false
})

const isDragging = computed(() => startX.value !== null)
const displayX = computed(() => (confirmed.value ? maxSlide.value : dragX.value))
const thumbTransform = computed(
  () => `translate3d(${(isRtl.value ? -1 : 1) * displayX.value}px, 0, 0)`,
)

const fillScale = computed(() => {
  if (confirmed.value) return 1
  if (dragX.value <= 0 || maxSlide.value <= 0) return 0
  return Math.max(0, Math.min(1, dragX.value / maxSlide.value))
})

const displayLabel = computed(() => props.label ?? locale.value.dragToConfirm)
const displayConfirmed = computed(() => props.confirmedLabel ?? locale.value.confirmed)
const sfxText = computed(() => {
  if (props.sfx === false || props.sfx === '') return ''
  if (props.sfx === true || props.sfx === 'auto') return locale.value.sfx.lock
  return props.sfx
})

watch(confirmed, (now, prev) => {
  if (!now && prev) {
    startX.value = null
    dragX.value = 0
    microFx.cancel()
  } else if (now && !prev) {
    measureMaxSlide()
  }
})

function finishConfirm() {
  measureMaxSlide()
  confirmed.value = true
  dragX.value = maxSlide.value
  microFx.trigger()
  emit('confirm')
}

function onPointerDown(e: PointerEvent) {
  if (props.disabled || confirmed.value) return
  measureMaxSlide()
  startX.value = e.clientX
  ;(e.currentTarget as HTMLElement | null)?.setPointerCapture?.(e.pointerId)
}

function onPointerMove(e: PointerEvent) {
  if (startX.value === null) return
  const dirSign = isRtl.value ? -1 : 1
  const delta = Math.max(0, Math.min(maxSlide.value, (e.clientX - startX.value) * dirSign))
  dragX.value = delta
  if (maxSlide.value > 0 && delta >= maxSlide.value * 0.85) {
    startX.value = null
    finishConfirm()
  }
}

function onPointerUp() {
  if (startX.value === null) return
  startX.value = null
  dragX.value = 0
}

function onKeydown(e: KeyboardEvent) {
  if (props.disabled || confirmed.value) return
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    finishConfirm()
  }
}

const rootAttrs = computed(() =>
  mergePtAttrs(
    { class: [ns.b(), ns.is('confirmed', confirmed.value), ns.is('dragging', isDragging.value)] },
    props.pt?.root,
    attrs,
  ),
)
</script>

<template>
  <div ref="trackRef" v-bind="rootAttrs">
    <div ref="shellRef" :class="ns.e('shell')">
      <span
        :class="ns.e('fill')"
        :style="{ transform: `scaleX(${fillScale})` }"
        aria-hidden="true"
      />
      <button
        ref="thumbRef"
        type="button"
        :class="ns.e('thumb')"
        :disabled="props.disabled"
        :aria-label="confirmed ? displayConfirmed : displayLabel"
        :style="{ transform: thumbTransform }"
        v-bind="props.pt?.thumb"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerUp"
        @keydown="onKeydown"
      >
        <svg
          v-if="confirmed"
          viewBox="0 0 16 16"
          width="16"
          height="16"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M3 8.5L6.5 12L13 4.5"
            stroke="currentColor"
            stroke-width="2.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        <svg v-else viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
          <path
            d="M3 8H13M9 4L13 8L9 12"
            stroke="currentColor"
            stroke-width="2.4"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>
      <span :class="ns.e('label')" v-bind="props.pt?.label">
        {{ confirmed ? displayConfirmed : displayLabel }}
      </span>
    </div>
    <span
      v-if="microFx.active.value"
      :key="microFx.seq.value"
      :class="[ns.e('fx'), 'ac-fx-stage']"
      aria-hidden="true"
    >
      <AcFxCloudPuff :class="ns.e('puff')" side="right" size="sm" />
      <span v-if="sfxText" :class="ns.e('sfx')">
        <AcOnomatopoeia
          :text="sfxText"
          tone="impact"
          size="md"
          :slash="false"
          :droplets="true"
          fade-mode="two-stage"
          fade-curve="short"
          :fade-duration-ms="620"
          decorative
        />
      </span>
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, useAttrs, useTemplateRef } from 'vue'
import { useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import type { AcSlideConfirmProps } from './slide-confirm.types'

defineOptions({
  name: 'AcSlideConfirm',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcSlideConfirmProps>(), {
  label: '滑动触发确认',
  confirmedLabel: '已确认',
  disabled: false,
})
const emit = defineEmits<{ confirm: [] }>()
const confirmed = defineModel<boolean>({ default: false })
const attrs = useAttrs()
const trackRef = useTemplateRef<HTMLDivElement>('trackRef')
const dragX = ref(0)
const startX = ref<number | null>(null)
const ns = useNamespace('slide-confirm')

const isDragging = computed(() => startX.value !== null)
const maxSlide = computed(() => Math.max(0, (trackRef.value?.clientWidth ?? 260) - 48))

function finishConfirm() {
  confirmed.value = true
  dragX.value = 0
  emit('confirm')
}

function onPointerDown(e: PointerEvent) {
  if (props.disabled || confirmed.value) return
  startX.value = e.clientX
  ;(e.currentTarget as HTMLElement | null)?.setPointerCapture?.(e.pointerId)
}

function onPointerMove(e: PointerEvent) {
  if (startX.value === null) return
  const delta = Math.max(0, Math.min(maxSlide.value, e.clientX - startX.value))
  dragX.value = delta
  if (delta >= maxSlide.value * 0.85 && maxSlide.value > 0) {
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
    <span
      :class="ns.e('fill')"
      :style="{ inlineSize: !confirmed && dragX > 0 ? `${dragX + 42}px` : '0px' }"
      aria-hidden="true"
    />
    <button
      type="button"
      :class="ns.e('thumb')"
      :disabled="props.disabled"
      :aria-label="confirmed ? props.confirmedLabel : props.label"
      :style="!confirmed && dragX > 0 ? { transform: `translateX(${dragX}px)` } : undefined"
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
      {{ confirmed ? props.confirmedLabel : props.label }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useNamespace } from '@ace-comic/hooks'
import type { AcStickerProps } from './sticker.types'

defineOptions({
  name: 'AcSticker',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcStickerProps>(), {
  tone: 'secondary',
  tilt: -4,
  draggable: false,
})
const offset = ref({ x: 0, y: 0 })
let origin: { x: number; y: number; sx: number; sy: number } | undefined
const ns = useNamespace('sticker')

const styleObj = computed(() => ({
  transform: `translate(${offset.value.x}px, ${offset.value.y}px) rotate(${props.tilt}deg)`,
}))

function onDown(e: PointerEvent) {
  if (!props.draggable) return
  origin = { x: e.clientX, y: e.clientY, sx: offset.value.x, sy: offset.value.y }
  ;(e.currentTarget as HTMLElement | null)?.setPointerCapture?.(e.pointerId)
}

function onMove(e: PointerEvent) {
  if (!origin) return
  offset.value = { x: origin.sx + (e.clientX - origin.x), y: origin.sy + (e.clientY - origin.y) }
}

function onUp() {
  origin = undefined
}

function onKeydown(e: KeyboardEvent) {
  if (!props.draggable) return
  const step = 8
  if (e.key === 'ArrowRight') {
    e.preventDefault()
    offset.value = { ...offset.value, x: offset.value.x + step }
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault()
    offset.value = { ...offset.value, x: offset.value.x - step }
  } else if (e.key === 'ArrowDown') {
    e.preventDefault()
    offset.value = { ...offset.value, y: offset.value.y + step }
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    offset.value = { ...offset.value, y: offset.value.y - step }
  }
}
</script>

<template>
  <span
    :class="[ns.b(), ns.m(props.tone), ns.is('draggable', props.draggable)]"
    :style="styleObj"
    :tabindex="props.draggable ? 0 : undefined"
    v-bind="props.pt?.root"
    @pointerdown="onDown"
    @pointermove="onMove"
    @pointerup="onUp"
    @pointercancel="onUp"
    @keydown="onKeydown"
  >
    <slot />
  </span>
</template>

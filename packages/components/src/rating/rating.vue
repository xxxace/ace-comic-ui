<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue'
import { useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import type { AcRatingProps } from './rating.types'

defineOptions({
  name: 'AcRating',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcRatingProps>(), {
  max: 5,
  disabled: false,
  readonly: false,
  ariaLabel: 'Rating',
})

const model = defineModel<number>({ default: 0 })
const hovered = ref(0)
const attrs = useAttrs()
const ns = useNamespace('rating')

const activeValue = computed(() => hovered.value || model.value)
const stars = computed(() => Array.from({ length: props.max }, (_, i) => i + 1))

function select(val: number) {
  if (props.disabled || props.readonly) return
  model.value = val
}

function onKeydown(event: KeyboardEvent, current: number) {
  if (props.disabled || props.readonly) return
  if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
    event.preventDefault()
    select(Math.min(props.max, current + 1))
  } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
    event.preventDefault()
    select(Math.max(0, current - 1))
  }
}

const rootAttrs = computed(() =>
  mergePtAttrs(
    { class: ns.b(), role: 'radiogroup', 'aria-label': props.ariaLabel },
    props.pt?.root,
    attrs,
  ),
)
</script>

<template>
  <div v-bind="rootAttrs" @mouseleave="hovered = 0">
    <button
      v-for="star in stars"
      :key="star"
      type="button"
      role="radio"
      :aria-checked="model === star"
      :aria-label="`${star} / ${props.max}`"
      :disabled="props.disabled"
      :class="[ns.e('star'), ns.is('filled', star <= activeValue)]"
      v-bind="props.pt?.star"
      @mouseenter="!props.disabled && !props.readonly && (hovered = star)"
      @click="select(star)"
      @keydown="onKeydown($event, star)"
    >
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <path
          d="M12 2.4l2.9 6.1 6.7.9-4.9 4.7 1.2 6.7L12 17.6 6.1 20.8l1.2-6.7L2.4 9.4l6.7-.9L12 2.4z"
          :fill="star <= activeValue ? 'currentColor' : 'none'"
          stroke="var(--ac-color-border)"
          stroke-width="2"
          stroke-linejoin="round"
        />
      </svg>
    </button>
  </div>
</template>

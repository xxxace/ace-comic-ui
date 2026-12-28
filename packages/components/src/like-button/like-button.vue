<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import type { AcLikeButtonProps } from './like-button.types'

defineOptions({
  name: 'AcLikeButton',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcLikeButtonProps>(), {
  count: 0,
  disabled: false,
  ariaLabel: 'Like',
})
const liked = defineModel<boolean>({ default: false })
const attrs = useAttrs()
const ns = useNamespace('like-button')

const displayCount = computed(() => props.count + (liked.value ? 1 : 0))
const rootAttrs = computed(() =>
  mergePtAttrs(
    {
      type: 'button',
      class: [ns.b(), ns.is('liked', liked.value)],
      'aria-pressed': liked.value,
      'aria-label': props.ariaLabel,
      disabled: props.disabled || undefined,
      onClick: () => {
        liked.value = !liked.value
      },
    },
    props.pt?.root,
    attrs,
  ),
)
</script>

<template>
  <button v-bind="rootAttrs">
    <span :class="ns.e('icon')" aria-hidden="true" v-bind="props.pt?.icon">
      <svg viewBox="0 0 20 20" width="18" height="18" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M10 17.2s-6.5-4.1-7.8-7.9C1.3 6.5 3.1 3.5 6 3.5c1.7 0 3.1.9 4 2.2.9-1.3 2.3-2.2 4-2.2 2.9 0 4.7 3 3.8 5.8-1.3 3.8-7.8 7.9-7.8 7.9z"
          :fill="liked ? 'currentColor' : 'none'"
          stroke="currentColor"
          stroke-width="2"
          stroke-linejoin="round"
        />
      </svg>
    </span>
    <span :class="ns.e('count')" v-bind="props.pt?.count">{{ displayCount }}</span>
  </button>
</template>

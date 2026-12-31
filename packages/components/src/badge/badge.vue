<script setup lang="ts">
import { computed, ref, useAttrs, useSlots, watch } from 'vue'
import { useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import type { AcBadgeProps } from './badge.types'

defineOptions({
  name: 'AcBadge',
  inheritAttrs: false,
})

const {
  value,
  max = 99,
  dot = false,
  tone = 'impact',
  hidden = false,
  pt,
} = defineProps<AcBadgeProps>()
const attrs = useAttrs()
const slots = useSlots()
const ns = useNamespace('badge')

const popKey = ref(0)
const isPopping = ref(false)

watch(
  () => value,
  () => {
    popKey.value += 1
    isPopping.value = true
  },
)

const displayText = computed(() => {
  if (dot) return ''
  if (typeof value === 'number' && value > max) return `${max}+`
  return value === undefined ? '' : String(value)
})

const isWrapped = computed(() => Boolean(slots.default))
const showIndicator = computed(() => !hidden && (dot || displayText.value !== ''))

const rootAttrs = computed(() =>
  mergePtAttrs(
    {
      class: [ns.b(), ns.m(tone), ns.is('dot', dot), ns.is('wrapped', isWrapped.value)],
      'data-tone': tone,
    },
    pt?.root,
    attrs,
  ),
)

const contentAttrs = computed(() =>
  mergePtAttrs(
    {
      class: [ns.e('content'), ns.is('popping', isPopping.value && isWrapped.value)],
      'aria-hidden': dot ? 'true' : undefined,
    },
    pt?.content,
  ),
)
</script>

<template>
  <span v-bind="rootAttrs">
    <slot />
    <sup v-if="showIndicator" :key="popKey" v-bind="contentAttrs">
      {{ displayText }}
    </sup>
  </span>
</template>

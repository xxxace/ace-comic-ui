<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import type { AcOnomatopoeiaProps } from './onomatopoeia.types'

defineOptions({
  name: 'AcOnomatopoeia',
  inheritAttrs: false,
})

const {
  text,
  tone = 'ink',
  size = 'md',
  tilted = true,
  pop = false,
  decorative = true,
  pt,
} = defineProps<AcOnomatopoeiaProps>()

const attrs = useAttrs()
const ns = useNamespace('onomatopoeia')

const rootAttrs = computed(() =>
  mergePtAttrs(
    {
      class: [ns.b(), ns.m(tone), ns.m(size), ns.is('tilted', tilted), ns.is('pop', pop)],
      'aria-hidden': decorative ? 'true' : undefined,
      'data-tone': tone,
    },
    pt?.root,
    attrs,
  ),
)

const textAttrs = computed(() => mergePtAttrs({ class: ns.e('text') }, pt?.text))
</script>

<template>
  <span v-if="text || $slots.default" v-bind="rootAttrs">
    <span v-bind="textAttrs">
      <slot>{{ text }}</slot>
    </span>
  </span>
</template>

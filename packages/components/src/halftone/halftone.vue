<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import type { AcHalftoneProps } from './halftone.types'

defineOptions({
  name: 'AcHalftone',
  inheritAttrs: false,
})

const { placement = 'corner-br', density = 'fine', pt } = defineProps<AcHalftoneProps>()
const attrs = useAttrs()
const ns = useNamespace('halftone')

const rootAttrs = computed(() =>
  mergePtAttrs(
    {
      class: [ns.b(), ns.m(placement), ns.m(density)],
      'data-placement': placement,
    },
    pt?.root,
    attrs,
  ),
)

const dotsAttrs = computed(() =>
  mergePtAttrs({ class: ns.e('dots'), 'aria-hidden': 'true' }, pt?.dots),
)
const contentAttrs = computed(() => mergePtAttrs({ class: ns.e('content') }, pt?.content))
</script>

<template>
  <div v-bind="rootAttrs">
    <div v-bind="dotsAttrs" />
    <div v-bind="contentAttrs">
      <slot />
    </div>
  </div>
</template>

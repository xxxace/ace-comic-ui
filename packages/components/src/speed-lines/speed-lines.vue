<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import type { AcSpeedLinesProps } from './speed-lines.types'

defineOptions({
  name: 'AcSpeedLines',
  inheritAttrs: false,
})

const {
  mode = 'focus',
  tone = 'ink',
  active = true,
  opacity,
  pt,
} = defineProps<AcSpeedLinesProps>()

const attrs = useAttrs()
const ns = useNamespace('speed-lines')

const rootAttrs = computed(() =>
  mergePtAttrs(
    {
      class: [ns.b(), ns.m(mode), ns.m(tone), ns.is('active', active)],
      style: opacity !== undefined ? { '--ac-speedlines-opacity': String(opacity) } : undefined,
      'data-mode': mode,
      'data-active': String(active),
    },
    pt?.root,
    attrs,
  ),
)

const raysAttrs = computed(() =>
  mergePtAttrs({ class: ns.e('rays'), 'aria-hidden': 'true' }, pt?.rays),
)
const contentAttrs = computed(() => mergePtAttrs({ class: ns.e('content') }, pt?.content))
</script>

<template>
  <div v-bind="rootAttrs">
    <div :class="ns.e('clip')" aria-hidden="true">
      <div v-bind="raysAttrs" />
    </div>
    <div v-bind="contentAttrs">
      <slot />
    </div>
  </div>
</template>

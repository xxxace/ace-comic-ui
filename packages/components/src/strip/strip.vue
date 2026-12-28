<script setup lang="ts">
import { useNamespace } from '@ace-comic/hooks'
import type { AcStripProps } from './strip.types'

defineOptions({
  name: 'AcStrip',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcStripProps>(), {
  direction: 'vertical',
  gap: 'md',
})
const ns = useNamespace('strip')
</script>

<template>
  <div
    :class="[ns.b(), ns.m(props.direction), ns.m(`gap-${props.gap}`)]"
    v-bind="props.pt?.root"
  >
    <slot />
  </div>
</template>

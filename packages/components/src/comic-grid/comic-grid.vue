<script setup lang="ts">
import { useNamespace } from '@ace-comic/hooks'
import type { AcComicGridProps } from './comic-grid.types'

defineOptions({
  name: 'AcComicGrid',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcComicGridProps>(), {
  columns: 2,
  gap: '16px',
})
const ns = useNamespace('comic-grid')
</script>

<template>
  <div
    :class="ns.b()"
    :style="{ '--ac-comic-grid-cols': String(props.columns), '--ac-comic-grid-gap': props.gap }"
    v-bind="props.pt?.root"
  >
    <slot />
  </div>
</template>

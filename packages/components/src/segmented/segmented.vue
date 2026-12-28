<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import { RekaToggleGroupItem, RekaToggleGroupRoot } from '../_internal/reka'
import type { AcSegmentedProps } from './segmented.types'

defineOptions({
  name: 'AcSegmented',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcSegmentedProps>(), {
  disabled: false,
})

const model = defineModel<string>({ default: '' })
const attrs = useAttrs()
const ns = useNamespace('segmented')

const rootAttrs = computed(() =>
  mergePtAttrs({ class: ns.b(), disabled: props.disabled || undefined }, props.pt?.root, attrs),
)
</script>

<template>
  <RekaToggleGroupRoot
    type="single"
    :model-value="model"
    v-bind="rootAttrs"
    @update:model-value="
      (next) => {
        if (typeof next === 'string' && next.length > 0) model = next
      }
    "
  >
    <RekaToggleGroupItem
      v-for="opt in props.options"
      :key="opt.value"
      :value="opt.value"
      :disabled="opt.disabled"
      :class="ns.e('item')"
      v-bind="props.pt?.item"
    >
      {{ opt.label }}
    </RekaToggleGroupItem>
  </RekaToggleGroupRoot>
</template>

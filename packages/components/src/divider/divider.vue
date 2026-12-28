<script setup lang="ts">
import { computed, useAttrs, useSlots } from 'vue'
import { useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import type { AcDividerProps } from './divider.types'

defineOptions({
  name: 'AcDivider',
  inheritAttrs: false,
})

const {
  orientation = 'horizontal',
  variant = 'solid',
  label,
  pt,
} = defineProps<AcDividerProps>()

const attrs = useAttrs()
const slots = useSlots()
const ns = useNamespace('divider')

const hasLabel = computed(() => orientation === 'horizontal' && Boolean(label || slots.default))

const rootAttrs = computed(() =>
  mergePtAttrs(
    {
      class: [ns.b(), ns.m(orientation), ns.m(variant), hasLabel.value ? 'has-label' : undefined],
      role: 'separator',
      'aria-orientation': orientation,
    },
    pt?.root,
    attrs,
  ),
)

const labelAttrs = computed(() => mergePtAttrs({ class: ns.e('label') }, pt?.label))
</script>

<template>
  <div v-bind="rootAttrs">
    <span v-if="hasLabel" v-bind="labelAttrs">
      <slot>{{ label }}</slot>
    </span>
  </div>
</template>

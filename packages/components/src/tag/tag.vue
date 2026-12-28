<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useLocale, useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import type { AcTagProps } from './tag.types'

defineOptions({
  name: 'AcTag',
  inheritAttrs: false,
})

const {
  variant = 'solid',
  tone = 'default',
  size = 'md',
  shape = 'pill',
  closable = false,
  closeLabel,
  pt,
} = defineProps<AcTagProps>()

const emit = defineEmits<{
  close: [event: MouseEvent]
}>()

const attrs = useAttrs()
const locale = useLocale()
const ns = useNamespace('tag')

const rootAttrs = computed(() =>
  mergePtAttrs(
    {
      class: [ns.b(), ns.m(variant), ns.m(tone), ns.m(size), ns.m(shape)],
      'data-variant': variant,
      'data-tone': tone,
    },
    pt?.root,
    attrs,
  ),
)

const labelAttrs = computed(() => mergePtAttrs({ class: ns.e('label') }, pt?.label))
const closeAttrs = computed(() =>
  mergePtAttrs(
    {
      class: ns.e('close'),
      type: 'button',
      'aria-label': closeLabel ?? locale.value.dialogClose,
      onClick: (event: MouseEvent) => emit('close', event),
    },
    pt?.close,
  ),
)
</script>

<template>
  <span v-bind="rootAttrs">
    <span v-bind="labelAttrs">
      <slot />
    </span>
    <button v-if="closable" v-bind="closeAttrs">×</button>
  </span>
</template>

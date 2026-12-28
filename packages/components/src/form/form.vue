<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import type { AcFormProps } from './form.types'

defineOptions({
  name: 'AcForm',
  inheritAttrs: false,
})

const { novalidate = true, pt } = defineProps<AcFormProps>()
const emit = defineEmits<{ submit: [event: SubmitEvent] }>()
const attrs = useAttrs()
const ns = useNamespace('form')

const rootAttrs = computed(() =>
  mergePtAttrs(
    {
      class: ns.b(),
      novalidate: novalidate || undefined,
      onSubmit: (event: SubmitEvent) => emit('submit', event),
    },
    pt?.root,
    attrs,
  ),
)
</script>

<template>
  <form v-bind="rootAttrs">
    <slot />
  </form>
</template>

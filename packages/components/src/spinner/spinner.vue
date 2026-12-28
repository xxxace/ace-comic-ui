<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useLocale, useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import type { AcSpinnerProps } from './spinner.types'

defineOptions({
  name: 'AcSpinner',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcSpinnerProps>(), {
  size: 'md',
})

const attrs = useAttrs()
const locale = useLocale()
const ns = useNamespace('spinner')

const rootAttrs = computed(() =>
  mergePtAttrs(
    {
      class: [ns.b(), ns.m(props.size)],
      role: 'status',
      'aria-label': props.label ?? locale.value.buttonLoading,
    },
    props.pt?.root,
    attrs,
  ),
)
</script>

<template>
  <span v-bind="rootAttrs">
    <span :class="ns.e('ring')" aria-hidden="true" v-bind="props.pt?.ring">
      <svg :class="ns.e('svg')" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle
          cx="24"
          cy="24"
          r="17"
          stroke="var(--ac-color-primary)"
          stroke-width="4"
          stroke-linecap="round"
          stroke-dasharray="30 78"
        />
        <circle
          cx="24"
          cy="24"
          r="17"
          stroke="var(--ac-color-ink)"
          stroke-width="4"
          stroke-linecap="round"
          stroke-dasharray="18 90"
          stroke-dashoffset="-52"
        />
        <circle cx="24" cy="7" r="3" fill="var(--ac-color-secondary)" stroke="var(--ac-color-ink)" stroke-width="1.5" />
      </svg>
    </span>
    <span v-if="props.label" :class="ns.e('label')" v-bind="props.pt?.label">
      {{ props.label }}
    </span>
  </span>
</template>

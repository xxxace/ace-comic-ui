<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useFormField, useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import {
  RekaNumberFieldDecrement,
  RekaNumberFieldIncrement,
  RekaNumberFieldInput,
  RekaNumberFieldRoot,
} from '../_internal/reka'
import type { AcNumberInputProps } from './number-input.types'

defineOptions({
  name: 'AcNumberInput',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcNumberInputProps>(), {
  step: 1,
  disabled: undefined,
  readonly: undefined,
})

const model = defineModel<number>({ default: 0 })
const attrs = useAttrs()
const field = useFormField()
const ns = useNamespace('number-input')

const rootAttrs = computed(() =>
  mergePtAttrs(
    {
      class: ns.b(),
      id: props.id ?? field?.id,
      name: props.name ?? field?.name,
      min: props.min,
      max: props.max,
      step: props.step,
      disabled: Boolean(props.disabled ?? field?.disabled) || undefined,
      readonly: Boolean(props.readonly ?? field?.readonly) || undefined,
    },
    props.pt?.root,
    attrs,
  ),
)
</script>

<template>
  <RekaNumberFieldRoot
    :model-value="model"
    v-bind="rootAttrs"
    @update:model-value="
      (next: number | undefined) => (model = typeof next === 'number' && Number.isFinite(next) ? next : 0)
    "
  >
    <RekaNumberFieldDecrement :class="ns.e('btn')" aria-label="Decrease" v-bind="props.pt?.decrement">
      <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true">
        <path d="M3.5 8H12.5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" />
      </svg>
    </RekaNumberFieldDecrement>
    <RekaNumberFieldInput :class="ns.e('input')" v-bind="props.pt?.input" />
    <RekaNumberFieldIncrement :class="ns.e('btn')" aria-label="Increase" v-bind="props.pt?.increment">
      <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true">
        <path
          d="M8 3.5V12.5M3.5 8H12.5"
          stroke="currentColor"
          stroke-width="2.6"
          stroke-linecap="round"
        />
      </svg>
    </RekaNumberFieldIncrement>
  </RekaNumberFieldRoot>
</template>

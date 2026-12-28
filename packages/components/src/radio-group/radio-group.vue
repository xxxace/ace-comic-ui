<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useFormField, useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import { RekaRadioGroupRoot } from '../_internal/reka'
import { AcRadioGroupItem } from './radio-group-primitives'
import type { AcRadioGroupProps } from './radio-group.types'

defineOptions({
  name: 'AcRadioGroup',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcRadioGroupProps>(), {
  orientation: 'horizontal',
  disabled: undefined,
  required: undefined,
})

const model = defineModel<string>({ default: '' })
const attrs = useAttrs()
const field = useFormField()
const ns = useNamespace('radio-group')

const rootAttrs = computed(() =>
  mergePtAttrs(
    {
      class: [ns.b(), ns.m(props.orientation)],
      name: props.name ?? field?.name,
      orientation: props.orientation,
      disabled: (props.disabled ?? field?.disabled) || undefined,
      required: (props.required ?? field?.required) || undefined,
      'aria-invalid': field?.invalid ? 'true' : undefined,
      'aria-describedby': field?.describedBy,
    },
    props.pt?.root,
    attrs,
  ),
)
</script>

<template>
  <RekaRadioGroupRoot
    :model-value="model"
    v-bind="rootAttrs"
    @update:model-value="(next) => (model = String(next ?? ''))"
  >
    <slot>
      <AcRadioGroupItem
        v-for="opt in props.options"
        :key="opt.value"
        :value="opt.value"
        :disabled="opt.disabled"
        :label="opt.label"
      />
    </slot>
  </RekaRadioGroupRoot>
</template>

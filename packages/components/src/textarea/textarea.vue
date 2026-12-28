<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useFormField, useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import type { AcTextareaProps } from './textarea.types'

defineOptions({
  name: 'AcTextarea',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcTextareaProps>(), {
  rows: 4,
  disabled: undefined,
  readonly: undefined,
  required: undefined,
  invalid: undefined,
  showCount: false,
})

const model = defineModel<string>({ default: '' })
const attrs = useAttrs()
const field = useFormField()
const ns = useNamespace('textarea')

const isDisabled = computed(() => Boolean(props.disabled ?? field?.disabled))
const isReadonly = computed(() => Boolean(props.readonly ?? field?.readonly))
const isRequired = computed(() => Boolean(props.required ?? field?.required))
const isInvalid = computed(() => Boolean(props.invalid ?? field?.invalid))

const rootAttrs = computed(() =>
  mergePtAttrs({ class: [ns.b(), ns.is('invalid', isInvalid.value)] }, props.pt?.root),
)
const controlAttrs = computed(() =>
  mergePtAttrs(
    {
      class: ns.e('control'),
      id: props.id ?? field?.id,
      name: props.name ?? field?.name,
      rows: props.rows,
      placeholder: props.placeholder,
      maxlength: props.maxlength,
      disabled: isDisabled.value || undefined,
      readonly: isReadonly.value || undefined,
      required: isRequired.value || undefined,
      'aria-invalid': isInvalid.value ? 'true' : undefined,
      'aria-describedby': field?.describedBy,
    },
    props.pt?.textarea,
    attrs,
  ),
)
</script>

<template>
  <div v-bind="rootAttrs">
    <textarea v-model="model" v-bind="controlAttrs" />
    <span v-if="props.showCount" :class="ns.e('count')" v-bind="props.pt?.count">
      {{ model.length }}{{ props.maxlength ? ` / ${props.maxlength}` : '' }}
    </span>
  </div>
</template>

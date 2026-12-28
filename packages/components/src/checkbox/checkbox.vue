<script setup lang="ts">
import { computed, useAttrs, useId } from 'vue'
import { useFormField, useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import { RekaCheckboxIndicator, RekaCheckboxRoot } from '../_internal/reka'
import type { AcCheckboxProps, AcCheckboxState } from './checkbox.types'

defineOptions({
  name: 'AcCheckbox',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcCheckboxProps>(), {
  disabled: undefined,
  required: undefined,
  invalid: undefined,
})
const model = defineModel<AcCheckboxState>({ default: false })
const attrs = useAttrs()
const field = useFormField()
const ns = useNamespace('checkbox')
const autoId = useId()

const controlId = computed(() => props.id ?? field?.id ?? autoId)
const isDisabled = computed(() => Boolean(props.disabled ?? field?.disabled))
const isRequired = computed(() => Boolean(props.required ?? field?.required))
const isInvalid = computed(() => Boolean(props.invalid ?? field?.invalid))

const rootAttrs = computed(() =>
  mergePtAttrs({ class: [ns.b(), ns.is('invalid', isInvalid.value)] }, props.pt?.root),
)

const controlAttrs = computed(() =>
  mergePtAttrs(
    {
      class: ns.e('control'),
      id: controlId.value,
      name: props.name ?? field?.name,
      value: props.value,
      disabled: isDisabled.value || undefined,
      required: isRequired.value || undefined,
      'aria-invalid': isInvalid.value ? 'true' : undefined,
      'aria-describedby': field?.describedBy,
    },
    props.pt?.control,
    attrs,
  ),
)
</script>

<template>
  <span v-bind="rootAttrs">
    <RekaCheckboxRoot
      :model-value="model"
      v-bind="controlAttrs"
      @update:model-value="(next) => (model = next)"
    >
      <RekaCheckboxIndicator :class="ns.e('indicator')" v-bind="props.pt?.indicator">
        <svg v-if="model === 'indeterminate'" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M3 8h10" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
        </svg>
        <svg v-else viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="M3 8.5l3.2 3.2L13 4.8"
            stroke="currentColor"
            stroke-width="2.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </RekaCheckboxIndicator>
    </RekaCheckboxRoot>
    <label
      v-if="props.label || $slots.default"
      :for="controlId"
      :class="ns.e('label')"
      v-bind="props.pt?.label"
    >
      <slot>{{ props.label }}</slot>
    </label>
  </span>
</template>

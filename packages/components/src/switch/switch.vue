<script setup lang="ts">
import { computed, useAttrs, useId } from 'vue'
import { useAcConfig, useFormField, useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import { RekaSwitchRoot, RekaSwitchThumb } from '../_internal/reka'
import type { AcSwitchProps } from './switch.types'

defineOptions({
  name: 'AcSwitch',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcSwitchProps>(), {
  disabled: undefined,
  required: undefined,
  size: 'md',
})

const model = defineModel<boolean>({ default: false })
const attrs = useAttrs()
const field = useFormField()
const cfg = useAcConfig()
const ns = useNamespace('switch')
const autoId = useId()

const controlId = computed(() => props.id ?? field?.id ?? autoId)
const isDisabled = computed(() => Boolean(props.disabled ?? field?.disabled))
const isRequired = computed(() => Boolean(props.required ?? field?.required))

function onUpdate(next: boolean) {
  model.value = next
  cfg?.soundAdapter?.onPress?.()
}

const rootAttrs = computed(() =>
  mergePtAttrs({ class: [ns.b(), ns.m(props.size)] }, props.pt?.root),
)

const controlAttrs = computed(() =>
  mergePtAttrs(
    {
      class: ns.e('control'),
      id: controlId.value,
      name: props.name ?? field?.name,
      disabled: isDisabled.value || undefined,
      required: isRequired.value || undefined,
      'aria-describedby': field?.describedBy,
      'aria-invalid': field?.invalid ? 'true' : undefined,
    },
    props.pt?.control,
    attrs,
  ),
)
</script>

<template>
  <span v-bind="rootAttrs">
    <label
      v-if="props.label || $slots.default"
      :for="controlId"
      :class="ns.e('label')"
      v-bind="props.pt?.label"
    >
      <slot>{{ props.label }}</slot>
    </label>
    <RekaSwitchRoot :model-value="model" v-bind="controlAttrs" @update:model-value="onUpdate">
      <RekaSwitchThumb :class="ns.e('thumb')" v-bind="props.pt?.thumb" />
      <span v-if="model && props.checkedLabel" :class="ns.e('state')" aria-hidden="true">
        {{ props.checkedLabel }}
      </span>
      <span
        v-else-if="!model && props.uncheckedLabel"
        :class="ns.e('state')"
        style="margin-inline-start: auto"
        aria-hidden="true"
      >
        {{ props.uncheckedLabel }}
      </span>
    </RekaSwitchRoot>
  </span>
</template>

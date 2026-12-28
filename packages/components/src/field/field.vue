<script setup lang="ts">
import { computed, provide, reactive, useAttrs, useId } from 'vue'
import { FORM_FIELD_KEY, useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import type { AcFieldProps } from './field.types'

defineOptions({
  name: 'AcField',
  inheritAttrs: false,
})

const props = defineProps<AcFieldProps>()
const attrs = useAttrs()
const ns = useNamespace('field')
const autoId = useId()
const msgId = useId()

const controlId = computed(() => props.id ?? autoId)
const hasMessage = computed(() => Boolean(props.error || props.hint))
const fieldContext = reactive({
  id: controlId,
  name: computed(() => props.name),
  disabled: computed(() => props.disabled),
  readonly: computed(() => props.readonly),
  required: computed(() => props.required),
  invalid: computed(() => Boolean(props.error)),
  describedBy: computed(() => (hasMessage.value ? msgId : undefined)),
})

provide(FORM_FIELD_KEY, fieldContext)

const rootAttrs = computed(() =>
  mergePtAttrs({ class: [ns.b(), ns.is('invalid', Boolean(props.error))] }, props.pt?.root, attrs),
)
</script>

<template>
  <div v-bind="rootAttrs">
    <label v-if="props.label || $slots.label" :for="controlId" :class="ns.e('label')" v-bind="props.pt?.label">
      <slot name="label">{{ props.label }}</slot>
      <span v-if="props.required" :class="ns.e('req')" aria-hidden="true">*</span>
    </label>
    <div :class="ns.e('control')" v-bind="props.pt?.control">
      <slot />
    </div>
    <p v-if="props.error" :id="msgId" :class="ns.e('error')" role="alert" v-bind="props.pt?.error">
      {{ props.error }}
    </p>
    <p v-else-if="props.hint" :id="msgId" :class="ns.e('hint')" v-bind="props.pt?.hint">
      {{ props.hint }}
    </p>
  </div>
</template>

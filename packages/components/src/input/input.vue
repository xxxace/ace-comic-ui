<script setup lang="ts">
import { computed, useAttrs, useTemplateRef } from 'vue'
import { useFormField, useLocale, useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import type { AcInputExpose, AcInputProps } from './input.types'

defineOptions({
  name: 'AcInput',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcInputProps>(), {
  type: 'text',
  size: 'md',
  shape: 'pill',
  disabled: undefined,
  readonly: undefined,
  required: undefined,
  invalid: undefined,
  clearable: false,
})

const emit = defineEmits<{
  clear: []
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
  keydown: [event: KeyboardEvent]
}>()

const model = defineModel<string>({ default: '' })
const attrs = useAttrs()
const field = useFormField()
const locale = useLocale()
const ns = useNamespace('input')
const inputRef = useTemplateRef<HTMLInputElement>('inputRef')

const isDisabled = computed(() => Boolean(props.disabled ?? field?.disabled))
const isReadonly = computed(() => Boolean(props.readonly ?? field?.readonly))
const isRequired = computed(() => Boolean(props.required ?? field?.required))
const isInvalid = computed(() => Boolean(props.invalid ?? field?.invalid))
const showClear = computed(
  () => props.clearable && !isDisabled.value && !isReadonly.value && model.value.length > 0,
)

function handleClear() {
  model.value = ''
  emit('clear')
  inputRef.value?.focus()
}

const rootAttrs = computed(() =>
  mergePtAttrs(
    {
      class: [
        ns.b(),
        ns.m(props.size),
        ns.m(props.shape),
        ns.is('disabled', isDisabled.value),
        ns.is('invalid', isInvalid.value),
      ],
      'data-size': props.size,
      'data-state': isInvalid.value ? 'invalid' : isDisabled.value ? 'disabled' : 'idle',
    },
    props.pt?.root,
  ),
)

const controlAttrs = computed(() =>
  mergePtAttrs(
    {
      class: ns.e('control'),
      id: props.id ?? field?.id,
      name: props.name ?? field?.name,
      type: props.type,
      placeholder: props.placeholder,
      disabled: isDisabled.value || undefined,
      readonly: isReadonly.value || undefined,
      required: isRequired.value || undefined,
      autocomplete: props.autocomplete,
      'aria-invalid': isInvalid.value ? 'true' : undefined,
      'aria-describedby': props.describedBy ?? field?.describedBy,
      onFocus: (event: FocusEvent) => emit('focus', event),
      onBlur: (event: FocusEvent) => emit('blur', event),
      onKeydown: (event: KeyboardEvent) => emit('keydown', event),
    },
    props.pt?.input,
    attrs,
  ),
)

defineExpose<AcInputExpose>({
  focus: () => inputRef.value?.focus(),
  blur: () => inputRef.value?.blur(),
  select: () => inputRef.value?.select(),
})
</script>

<template>
  <div v-bind="rootAttrs">
    <span v-if="$slots.leading" :class="ns.e('leading')" v-bind="props.pt?.leading">
      <slot name="leading" />
    </span>
    <input ref="inputRef" v-model="model" v-bind="controlAttrs" />
    <button
      v-if="showClear"
      :class="ns.e('clear')"
      type="button"
      :aria-label="locale.dialogClose"
      v-bind="props.pt?.clear"
      @click="handleClear"
    >
      ×
    </button>
    <span v-if="$slots.trailing" :class="ns.e('trailing')" v-bind="props.pt?.trailing">
      <slot name="trailing" />
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import { RekaPinInputInput, RekaPinInputRoot } from '../_internal/reka'
import type { AcPinInputProps } from './pin-input.types'

defineOptions({
  name: 'AcPinInput',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcPinInputProps>(), {
  length: 4,
  mask: false,
  disabled: false,
  placeholder: '○',
  otp: false,
})

const emit = defineEmits<{ complete: [value: string[]] }>()
const model = defineModel<string[]>({ default: () => [] })
const attrs = useAttrs()
const ns = useNamespace('pin-input')
const indices = computed(() => Array.from({ length: props.length }, (_, i) => i))

const rootAttrs = computed(() =>
  mergePtAttrs(
    {
      class: ns.b(),
      mask: props.mask,
      disabled: props.disabled || undefined,
      placeholder: props.placeholder,
      otp: props.otp,
    },
    props.pt?.root,
    attrs,
  ),
)
</script>

<template>
  <RekaPinInputRoot
    :model-value="model"
    v-bind="rootAttrs"
    @update:model-value="(next) => (model = next)"
    @complete="(val) => emit('complete', val)"
  >
    <RekaPinInputInput
      v-for="idx in indices"
      :key="idx"
      :index="idx"
      :class="ns.e('slot')"
      v-bind="props.pt?.input"
    />
  </RekaPinInputRoot>
</template>

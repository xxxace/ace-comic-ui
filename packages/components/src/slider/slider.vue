<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useFormField, useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import { RekaSliderRange, RekaSliderRoot, RekaSliderThumb, RekaSliderTrack } from '../_internal/reka'
import type { AcSliderProps } from './slider.types'

defineOptions({
  name: 'AcSlider',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcSliderProps>(), {
  min: 0,
  max: 100,
  step: 1,
  disabled: undefined,
})

const model = defineModel<number[]>({ default: () => [40] })
const attrs = useAttrs()
const field = useFormField()
const ns = useNamespace('slider')

const isTurbo = computed(() => {
  if (model.value.length !== 1) return false
  const val = model.value[0] ?? props.min
  const span = Math.max(1, props.max - props.min)
  return (val - props.min) / span >= 0.85
})

const rootAttrs = computed(() =>
  mergePtAttrs(
    {
      class: [ns.b(), ns.is('turbo', isTurbo.value)],
      min: props.min,
      max: props.max,
      step: props.step,
      name: props.name ?? field?.name,
      disabled: Boolean(props.disabled ?? field?.disabled) || undefined,
    },
    props.pt?.root,
    attrs,
  ),
)
</script>

<template>
  <RekaSliderRoot
    :model-value="model"
    v-bind="rootAttrs"
    @update:model-value="(next) => (model = next ?? [])"
  >
    <RekaSliderTrack :class="ns.e('track')" v-bind="props.pt?.track">
      <RekaSliderRange :class="ns.e('range')" v-bind="props.pt?.range" />
    </RekaSliderTrack>
    <RekaSliderThumb
      v-for="(_, index) in model"
      :key="index"
      :class="ns.e('thumb')"
      :aria-label="props.ariaLabel"
      v-bind="props.pt?.thumb"
    />
  </RekaSliderRoot>
</template>

<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import { RekaProgressIndicator, RekaProgressRoot } from '../_internal/reka'
import type { AcProgressProps } from './progress.types'

defineOptions({
  name: 'AcProgress',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcProgressProps>(), {
  value: 0,
  max: 100,
  tone: 'ink',
  striped: false,
  showValue: false,
})

const attrs = useAttrs()
const ns = useNamespace('progress')

const percent = computed(() => {
  const safeMax = props.max > 0 ? props.max : 100
  return Math.max(0, Math.min(100, Math.round((props.value / safeMax) * 100)))
})

const rootAttrs = computed(() =>
  mergePtAttrs(
    { class: [ns.b(), ns.m(props.tone), ns.is('striped', props.striped)] },
    props.pt?.root,
    attrs,
  ),
)
</script>

<template>
  <div v-bind="rootAttrs">
    <RekaProgressRoot
      :model-value="props.value"
      :max="props.max"
      :class="ns.e('track')"
      v-bind="props.pt?.track"
    >
      <RekaProgressIndicator
        :class="ns.e('indicator')"
        :style="{ transform: `translateX(-${100 - percent}%)` }"
        v-bind="props.pt?.indicator"
      />
    </RekaProgressRoot>
    <div v-if="props.label || props.showValue" :class="ns.e('meta')" v-bind="props.pt?.meta">
      <span>{{ props.label }}</span>
      <span v-if="props.showValue">{{ percent }}%</span>
    </div>
  </div>
</template>

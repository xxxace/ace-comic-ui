<script setup lang="ts">
import { useNamespace } from '@ace-comic/hooks'
import type { AcStepsProps } from './steps.types'

defineOptions({
  name: 'AcSteps',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcStepsProps>(), {
  current: 0,
})
const ns = useNamespace('steps')
</script>

<template>
  <ol :class="ns.b()" v-bind="props.pt?.root">
    <li
      v-for="(step, idx) in props.items"
      :key="`${step.title}-${idx}`"
      :class="[
        ns.e('item'),
        ns.is('done', idx < props.current),
        ns.is('active', idx === props.current),
      ]"
      :aria-current="idx === props.current ? 'step' : undefined"
      v-bind="props.pt?.item"
    >
      <span :class="ns.e('index')" v-bind="props.pt?.index">
        {{ idx < props.current ? '✓' : idx + 1 }}
      </span>
      <span>
        <span :class="ns.e('title')" v-bind="props.pt?.title">{{ step.title }}</span>
        <span v-if="step.description" :class="ns.e('desc')">{{ step.description }}</span>
      </span>
    </li>
  </ol>
</template>

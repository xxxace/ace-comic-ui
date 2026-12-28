<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import type { AcSkeletonProps } from './skeleton.types'

defineOptions({
  name: 'AcSkeleton',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcSkeletonProps>(), {
  shape: 'rect',
  animated: true,
})
const attrs = useAttrs()
const ns = useNamespace('skeleton')

const rootAttrs = computed(() =>
  mergePtAttrs(
    {
      class: [ns.b(), ns.m(props.shape), ns.is('animated', props.animated)],
      style: {
        inlineSize: props.width,
        blockSize: props.height,
      },
      'aria-hidden': 'true',
    },
    props.pt?.root,
    attrs,
  ),
)
</script>

<template>
  <span v-bind="rootAttrs" />
</template>

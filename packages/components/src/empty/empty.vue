<script setup lang="ts">
import { useNamespace } from '@ace-comic/hooks'
import type { AcEmptyProps } from './empty.types'

defineOptions({
  name: 'AcEmpty',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcEmptyProps>(), {
  title: '暂无内容',
})
const ns = useNamespace('empty')
</script>

<template>
  <div :class="ns.b()" v-bind="props.pt?.root">
    <div v-if="$slots.icon" :class="ns.e('icon')">
      <slot name="icon" />
    </div>
    <p :class="ns.e('title')" v-bind="props.pt?.title">{{ props.title }}</p>
    <p v-if="props.description" :class="ns.e('description')" v-bind="props.pt?.description">
      {{ props.description }}
    </p>
    <div v-if="$slots.action" :class="ns.e('action')" v-bind="props.pt?.action">
      <slot name="action" />
    </div>
  </div>
</template>

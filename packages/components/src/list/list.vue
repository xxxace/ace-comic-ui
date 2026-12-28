<script setup lang="ts">
import { useNamespace } from '@ace-comic/hooks'
import type { AcListProps } from './list.types'

defineOptions({
  name: 'AcList',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcListProps>(), {
  bordered: true,
})
const ns = useNamespace('list')
</script>

<template>
  <ul :class="[ns.b(), ns.is('bordered', props.bordered)]" v-bind="props.pt?.root">
    <li v-for="item in props.items" :key="item.id" :class="ns.e('item')" v-bind="props.pt?.item">
      <div :class="ns.e('body')">
        <span :class="ns.e('title')" v-bind="props.pt?.title">{{ item.title }}</span>
        <span v-if="item.description" :class="ns.e('description')" v-bind="props.pt?.description">
          {{ item.description }}
        </span>
      </div>
      <div v-if="$slots.action" :class="ns.e('action')" v-bind="props.pt?.action">
        <slot name="action" :item="item" />
      </div>
    </li>
  </ul>
</template>

<script setup lang="ts">
import { useNamespace } from '@ace-comic/hooks'
import {
  RekaAccordionContent,
  RekaAccordionHeader,
  RekaAccordionItem,
  RekaAccordionRoot,
  RekaAccordionTrigger,
} from '../_internal/reka'
import type { AcAccordionProps } from './accordion.types'

defineOptions({
  name: 'AcAccordion',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcAccordionProps>(), {
  type: 'single',
  collapsible: true,
})

const ns = useNamespace('accordion')
</script>

<template>
  <RekaAccordionRoot :type="props.type" :collapsible="props.collapsible" :class="ns.b()">
    <RekaAccordionItem
      v-for="item in props.items"
      :key="item.value"
      :value="item.value"
      :disabled="item.disabled"
      :class="ns.e('item')"
      v-bind="props.pt?.item"
    >
      <RekaAccordionHeader :class="ns.e('header')">
        <RekaAccordionTrigger :class="ns.e('trigger')" v-bind="props.pt?.trigger">
          <span>{{ item.title }}</span>
          <span :class="ns.e('chevron')" aria-hidden="true">▾</span>
        </RekaAccordionTrigger>
      </RekaAccordionHeader>
      <RekaAccordionContent :class="ns.e('content')" v-bind="props.pt?.content">
        {{ item.content }}
      </RekaAccordionContent>
    </RekaAccordionItem>
  </RekaAccordionRoot>
</template>

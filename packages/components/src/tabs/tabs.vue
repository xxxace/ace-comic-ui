<script setup lang="ts">
import { useNamespace } from '@ace-comic/hooks'
import { RekaTabsRoot } from '../_internal/reka'
import { AcTabsContent, AcTabsList, AcTabsTrigger } from './tabs-primitives'
import type { AcTabsProps } from './tabs.types'

defineOptions({
  name: 'AcTabs',
  inheritAttrs: false,
})

const props = defineProps<AcTabsProps>()
const model = defineModel<string>({ default: '' })
const ns = useNamespace('tabs')
</script>

<template>
  <RekaTabsRoot
    :model-value="model || props.items?.[0]?.value"
    :class="ns.b()"
    @update:model-value="(next) => (model = String(next ?? ''))"
  >
    <template v-if="props.items?.length">
      <AcTabsList v-bind="props.pt?.list">
        <AcTabsTrigger
          v-for="item in props.items"
          :key="item.value"
          :value="item.value"
          :disabled="item.disabled"
          v-bind="props.pt?.trigger"
        >
          {{ item.label }}
        </AcTabsTrigger>
      </AcTabsList>
      <AcTabsContent
        v-for="item in props.items"
        :key="item.value"
        :value="item.value"
        v-bind="props.pt?.content"
      >
        <slot :name="item.value">{{ item.label }}</slot>
      </AcTabsContent>
    </template>
    <slot v-else />
  </RekaTabsRoot>
</template>

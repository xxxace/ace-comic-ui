<script setup lang="ts">
import { useNamespace } from '@ace-comic/hooks'
import {
  RekaPaginationEllipsis,
  RekaPaginationList,
  RekaPaginationListItem,
  RekaPaginationNext,
  RekaPaginationPrev,
  RekaPaginationRoot,
} from '../_internal/reka'
import type { AcPaginationProps } from './pagination.types'

defineOptions({
  name: 'AcPagination',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcPaginationProps>(), {
  itemsPerPage: 10,
  siblingCount: 1,
})

const page = defineModel<number>('page', { default: 1 })
const ns = useNamespace('pagination')
</script>

<template>
  <RekaPaginationRoot
    :page="page"
    :total="props.total"
    :items-per-page="props.itemsPerPage"
    :sibling-count="props.siblingCount"
    :class="ns.b()"
    @update:page="(next) => (page = next)"
  >
    <RekaPaginationList v-slot="{ items }" :class="ns.e('list')">
      <RekaPaginationPrev :class="ns.e('btn')" v-bind="props.pt?.nav">‹</RekaPaginationPrev>
      <template v-for="(item, index) in items">
        <RekaPaginationListItem
          v-if="item.type === 'page'"
          :key="item.value"
          :value="item.value"
          :class="ns.e('btn')"
          v-bind="props.pt?.item"
        >
          {{ item.value }}
        </RekaPaginationListItem>
        <RekaPaginationEllipsis
          v-else
          :key="`ellipsis-${index}`"
          :index="index"
          :class="ns.e('ellipsis')"
        >
          …
        </RekaPaginationEllipsis>
      </template>
      <RekaPaginationNext :class="ns.e('btn')" v-bind="props.pt?.nav">›</RekaPaginationNext>
    </RekaPaginationList>
  </RekaPaginationRoot>
</template>

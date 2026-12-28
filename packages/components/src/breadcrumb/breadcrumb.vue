<script setup lang="ts">
import { useNamespace } from '@ace-comic/hooks'
import type { AcBreadcrumbProps } from './breadcrumb.types'

defineOptions({
  name: 'AcBreadcrumb',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcBreadcrumbProps>(), {
  separator: '/',
  ariaLabel: 'Breadcrumb',
})

const ns = useNamespace('breadcrumb')
</script>

<template>
  <nav :class="ns.b()" :aria-label="props.ariaLabel" v-bind="props.pt?.root">
    <ol :class="ns.e('list')" v-bind="props.pt?.list">
      <li
        v-for="(item, index) in props.items"
        :key="`${item.label}-${index}`"
        :class="ns.e('item')"
        v-bind="props.pt?.item"
      >
        <a
          v-if="item.href && index < props.items.length - 1"
          :href="item.href"
          :class="ns.e('link')"
        >
          {{ item.label }}
        </a>
        <span
          v-else
          :class="ns.e('current')"
          :aria-current="index === props.items.length - 1 ? 'page' : undefined"
        >
          {{ item.label }}
        </span>
        <span
          v-if="index < props.items.length - 1"
          :class="ns.e('separator')"
          aria-hidden="true"
          v-bind="props.pt?.separator"
        >
          {{ props.separator }}
        </span>
      </li>
    </ol>
  </nav>
</template>

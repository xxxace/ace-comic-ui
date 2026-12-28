<script setup lang="ts">
import { useNamespace, useZIndex } from '@ace-comic/hooks'
import { useAcPortalAttrs, useAcTeleportTo } from '../_internal/portal'
import {
  RekaDropdownMenuContent,
  RekaDropdownMenuItem,
  RekaDropdownMenuPortal,
  RekaDropdownMenuRoot,
  RekaDropdownMenuSeparator,
  RekaDropdownMenuTrigger,
} from '../_internal/reka'
import type { AcDropdownMenuProps } from './dropdown-menu.types'

defineOptions({
  name: 'AcDropdownMenu',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcDropdownMenuProps>(), {
  sideOffset: 6,
})

const emit = defineEmits<{ select: [value: string] }>()
const ns = useNamespace('dropdown-menu')
const portalAttrs = useAcPortalAttrs()
const target = useAcTeleportTo(() => props.teleportTo)
const zIndex = useZIndex('dropdown')
</script>

<template>
  <RekaDropdownMenuRoot>
    <RekaDropdownMenuTrigger as-child>
      <slot />
    </RekaDropdownMenuTrigger>
    <RekaDropdownMenuPortal :to="target">
      <RekaDropdownMenuContent
        :class="ns.e('content')"
        :side-offset="props.sideOffset"
        :style="{ zIndex }"
        v-bind="props.pt?.content"
        :data-theme="portalAttrs['data-theme']"
        :data-ac-preset="portalAttrs['data-ac-preset']"
        :data-ac-motion="portalAttrs['data-ac-motion']"
        :dir="portalAttrs.dir"
      >
        <template v-for="(item, idx) in props.items" :key="`${item.value}-${idx}`">
          <RekaDropdownMenuSeparator v-if="item.separator" :class="ns.e('separator')" />
          <RekaDropdownMenuItem
            v-else
            :class="[ns.e('item'), ns.is('danger', Boolean(item.danger))]"
            :disabled="item.disabled"
            v-bind="props.pt?.item"
            @select="emit('select', item.value)"
          >
            {{ item.label }}
          </RekaDropdownMenuItem>
        </template>
      </RekaDropdownMenuContent>
    </RekaDropdownMenuPortal>
  </RekaDropdownMenuRoot>
</template>

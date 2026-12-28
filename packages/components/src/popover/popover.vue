<script setup lang="ts">
import {
  AcPopoverArrow,
  AcPopoverContent,
  AcPopoverRoot,
  AcPopoverTrigger,
} from './popover-primitives'
import type { AcPopoverProps } from './popover.types'

defineOptions({
  name: 'AcPopover',
  inheritAttrs: false,
})

const { side = 'bottom', align = 'center', sideOffset = 8, teleportTo, pt } = defineProps<AcPopoverProps>()
const open = defineModel<boolean>('open', { default: false })
</script>

<template>
  <AcPopoverRoot v-model:open="open">
    <AcPopoverTrigger as-child>
      <slot name="trigger" />
    </AcPopoverTrigger>
    <AcPopoverContent
      :side="side"
      :align="align"
      :side-offset="sideOffset"
      :teleport-to="teleportTo"
      v-bind="pt?.content"
    >
      <slot />
      <AcPopoverArrow v-bind="pt?.arrow" />
    </AcPopoverContent>
  </AcPopoverRoot>
</template>

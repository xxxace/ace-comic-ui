<script setup lang="ts">
import {
  AcTooltipArrow,
  AcTooltipContent,
  AcTooltipProvider,
  AcTooltipRoot,
  AcTooltipTrigger,
} from './tooltip-primitives'
import type { AcTooltipProps } from './tooltip.types'

defineOptions({
  name: 'AcTooltip',
  inheritAttrs: false,
})

const {
  content,
  side = 'top',
  sideOffset = 6,
  delayDuration = 180,
  tone = 'ink',
  disabled = false,
  teleportTo,
  pt,
} = defineProps<AcTooltipProps>()
</script>

<template>
  <AcTooltipProvider :delay-duration="delayDuration">
    <AcTooltipRoot :disabled="disabled">
      <AcTooltipTrigger as-child>
        <slot />
      </AcTooltipTrigger>
      <AcTooltipContent
        :side="side"
        :side-offset="sideOffset"
        :tone="tone"
        :teleport-to="teleportTo"
        v-bind="pt?.content"
      >
        <slot name="content">{{ content }}</slot>
        <AcTooltipArrow v-bind="pt?.arrow" />
      </AcTooltipContent>
    </AcTooltipRoot>
  </AcTooltipProvider>
</template>

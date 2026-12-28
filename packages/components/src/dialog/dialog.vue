<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useAcConfig } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import {
  AcDialogBody,
  AcDialogContent,
  AcDialogDescription,
  AcDialogFooter,
  AcDialogHeader,
  AcDialogRoot,
  AcDialogTitle,
  AcDialogTrigger,
} from './dialog-primitives'
import type { AcDialogProps } from './dialog.types'

defineOptions({
  name: 'AcDialog',
  inheritAttrs: false,
})

const {
  title,
  description,
  variant = 'default',
  size = 'md',
  showClose = true,
  closeLabel,
  teleportTo,
  modal = true,
  pt,
} = defineProps<AcDialogProps>()

const open = defineModel<boolean>('open', { default: false })
const attrs = useAttrs()
const cfg = useAcConfig()

function onOpenUpdate(next: boolean) {
  open.value = next
  if (next) cfg?.soundAdapter?.onOpen?.()
  else cfg?.soundAdapter?.onClose?.()
}

const describedByFallback = computed(() => (description ? undefined : { 'aria-describedby': undefined }))
const contentAttrs = computed(() => mergePtAttrs(describedByFallback.value, attrs))
const contentPt = computed(() =>
  pt ? { overlay: pt.overlay, content: pt.content, close: pt.close } : undefined,
)
</script>

<template>
  <AcDialogRoot :open="open" :modal="modal" @update:open="onOpenUpdate">
    <AcDialogTrigger v-if="$slots.trigger" as-child>
      <slot name="trigger" />
    </AcDialogTrigger>
    <AcDialogContent
      :variant="variant"
      :size="size"
      :show-close="showClose"
      :close-label="closeLabel"
      :teleport-to="teleportTo"
      :pt="contentPt"
      v-bind="contentAttrs"
    >
      <AcDialogHeader v-if="title || description || $slots.header" :pt="pt?.header">
        <slot name="header">
          <AcDialogTitle v-if="title" v-bind="pt?.title">
            {{ title }}
          </AcDialogTitle>
          <AcDialogDescription v-if="description" v-bind="pt?.description">
            {{ description }}
          </AcDialogDescription>
        </slot>
      </AcDialogHeader>
      <AcDialogBody v-bind="pt?.body">
        <slot />
      </AcDialogBody>
      <AcDialogFooter v-if="$slots.footer" v-bind="pt?.footer">
        <slot name="footer" />
      </AcDialogFooter>
    </AcDialogContent>
  </AcDialogRoot>
</template>

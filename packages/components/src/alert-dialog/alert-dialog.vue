<script setup lang="ts">
import { useLocale, useNamespace, useZIndex } from '@ace-comic/hooks'
import { useAcPortalAttrs, useAcTeleportTo } from '../_internal/portal'
import {
  RekaAlertDialogAction,
  RekaAlertDialogCancel,
  RekaAlertDialogContent,
  RekaAlertDialogDescription,
  RekaAlertDialogOverlay,
  RekaAlertDialogPortal,
  RekaAlertDialogRoot,
  RekaAlertDialogTitle,
  RekaAlertDialogTrigger,
} from '../_internal/reka'
import type { AcAlertDialogProps } from './alert-dialog.types'

defineOptions({
  name: 'AcAlertDialog',
  inheritAttrs: false,
})

const props = defineProps<AcAlertDialogProps>()

const emit = defineEmits<{ confirm: []; cancel: [] }>()
const open = defineModel<boolean>('open', { default: false })
const locale = useLocale()
const ns = useNamespace('alert-dialog')
const portalAttrs = useAcPortalAttrs()
const target = useAcTeleportTo(() => props.teleportTo)
const overlayZ = useZIndex('overlay')
const modalZ = useZIndex('modal')
</script>

<template>
  <RekaAlertDialogRoot v-model:open="open">
    <RekaAlertDialogTrigger v-if="$slots.trigger" as-child>
      <slot name="trigger" />
    </RekaAlertDialogTrigger>
    <RekaAlertDialogPortal :to="target">
      <RekaAlertDialogOverlay
        :class="ns.e('overlay')"
        :style="{ zIndex: overlayZ }"
        v-bind="{ ...portalAttrs, ...props.pt?.overlay }"
      />
      <RekaAlertDialogContent
        :class="ns.e('content')"
        :style="{ zIndex: modalZ }"
        v-bind="{
          ...(props.description ? {} : { 'aria-describedby': undefined }),
          ...props.pt?.content,
        }"
        :data-theme="portalAttrs['data-theme']"
        :data-ac-preset="portalAttrs['data-ac-preset']"
        :data-ac-motion="portalAttrs['data-ac-motion']"
        :dir="portalAttrs.dir"
      >
        <RekaAlertDialogTitle :class="ns.e('title')" v-bind="props.pt?.title">
          {{ props.title }}
        </RekaAlertDialogTitle>
        <RekaAlertDialogDescription
          v-if="props.description"
          :class="ns.e('description')"
          v-bind="props.pt?.description"
        >
          {{ props.description }}
        </RekaAlertDialogDescription>
        <slot />
        <div :class="ns.e('footer')" v-bind="props.pt?.footer">
          <RekaAlertDialogCancel :class="ns.e('btn')" @click="emit('cancel')">
            {{ props.cancelLabel ?? locale.cancel }}
          </RekaAlertDialogCancel>
          <RekaAlertDialogAction
            :class="[ns.e('btn'), ns.e('btn--confirm')]"
            @click="emit('confirm')"
          >
            {{ props.confirmLabel ?? locale.confirm }}
          </RekaAlertDialogAction>
        </div>
      </RekaAlertDialogContent>
    </RekaAlertDialogPortal>
  </RekaAlertDialogRoot>
</template>

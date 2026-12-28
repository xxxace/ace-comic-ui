<script setup lang="ts">
import { useLocale, useNamespace, useZIndex } from '@ace-comic/hooks'
import { useAcPortalAttrs, useAcTeleportTo } from '../_internal/portal'
import {
  RekaDialogClose,
  RekaDialogContent,
  RekaDialogDescription,
  RekaDialogOverlay,
  RekaDialogPortal,
  RekaDialogRoot,
  RekaDialogTitle,
  RekaDialogTrigger,
} from '../_internal/reka'
import type { AcDrawerProps } from './drawer.types'

defineOptions({
  name: 'AcDrawer',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcDrawerProps>(), {
  side: 'right',
  showClose: true,
})

const open = defineModel<boolean>('open', { default: false })
const ns = useNamespace('drawer')
const locale = useLocale()
const portalAttrs = useAcPortalAttrs()
const target = useAcTeleportTo(() => props.teleportTo)
const overlayZ = useZIndex('overlay')
const modalZ = useZIndex('modal')
</script>

<template>
  <RekaDialogRoot v-model:open="open">
    <RekaDialogTrigger v-if="$slots.trigger" as-child>
      <slot name="trigger" />
    </RekaDialogTrigger>
    <RekaDialogPortal :to="target">
      <RekaDialogOverlay
        :class="ns.e('overlay')"
        :style="{ zIndex: overlayZ }"
        v-bind="{ ...portalAttrs, ...props.pt?.overlay }"
      />
      <RekaDialogContent
        :class="[ns.e('content'), ns.e(`content--${props.side}`)]"
        :style="{ zIndex: modalZ }"
        v-bind="{ ...(props.description ? {} : { 'aria-describedby': undefined }), ...props.pt?.content }"
        :data-theme="portalAttrs['data-theme']"
        :data-ac-preset="portalAttrs['data-ac-preset']"
        :data-ac-motion="portalAttrs['data-ac-motion']"
        :dir="portalAttrs.dir"
      >
        <div v-if="props.title || props.description" :class="ns.e('header')" v-bind="props.pt?.header">
          <RekaDialogTitle v-if="props.title" :class="ns.e('title')">{{ props.title }}</RekaDialogTitle>
          <RekaDialogDescription v-if="props.description" :class="ns.e('description')">
            {{ props.description }}
          </RekaDialogDescription>
        </div>
        <div :class="ns.e('body')" v-bind="props.pt?.body">
          <slot />
        </div>
        <div v-if="$slots.footer" :class="ns.e('footer')" v-bind="props.pt?.footer">
          <slot name="footer" />
        </div>
        <RekaDialogClose
          v-if="props.showClose"
          type="button"
          :class="ns.e('close')"
          :aria-label="locale.dialogClose"
          v-bind="props.pt?.close"
        >
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true">
            <path
              d="M4 4L12 12M12 4L4 12"
              stroke="currentColor"
              stroke-width="2.4"
              stroke-linecap="round"
            />
          </svg>
        </RekaDialogClose>
      </RekaDialogContent>
    </RekaDialogPortal>
  </RekaDialogRoot>
</template>

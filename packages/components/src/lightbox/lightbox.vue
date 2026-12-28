<script setup lang="ts">
import { useLocale, useNamespace, useZIndex } from '@ace-comic/hooks'
import { useAcPortalAttrs, useAcTeleportTo } from '../_internal/portal'
import {
  RekaDialogClose,
  RekaDialogContent,
  RekaDialogOverlay,
  RekaDialogPortal,
  RekaDialogRoot,
  RekaDialogTitle,
} from '../_internal/reka'
import type { AcLightboxProps } from './lightbox.types'

defineOptions({
  name: 'AcLightbox',
  inheritAttrs: false,
})

const props = defineProps<AcLightboxProps>()
const open = defineModel<boolean>('open', { default: false })
const ns = useNamespace('lightbox')
const locale = useLocale()
const portalAttrs = useAcPortalAttrs()
const target = useAcTeleportTo(() => props.teleportTo)
const overlayZ = useZIndex('overlay')
const modalZ = useZIndex('modal')
</script>

<template>
  <RekaDialogRoot v-model:open="open">
    <RekaDialogPortal :to="target">
      <RekaDialogOverlay
        :class="ns.e('overlay')"
        :style="{ zIndex: overlayZ }"
        v-bind="props.pt?.overlay"
        :data-theme="portalAttrs['data-theme']"
        :data-ac-preset="portalAttrs['data-ac-preset']"
        :data-ac-motion="portalAttrs['data-ac-motion']"
        :dir="portalAttrs.dir"
      />
      <RekaDialogContent
        :class="ns.e('content')"
        :style="{ zIndex: modalZ }"
        :aria-describedby="undefined"
        v-bind="props.pt?.content"
        :data-theme="portalAttrs['data-theme']"
        :data-ac-preset="portalAttrs['data-ac-preset']"
        :data-ac-motion="portalAttrs['data-ac-motion']"
        :dir="portalAttrs.dir"
      >
        <RekaDialogTitle :class="ns.e('caption')" v-bind="props.pt?.caption">
          {{ props.caption ?? props.alt }}
        </RekaDialogTitle>
        <img :src="props.src" :alt="props.alt" :class="ns.e('image')" v-bind="props.pt?.image" />
        <RekaDialogClose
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

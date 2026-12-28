<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, provide } from 'vue'
import { useLocale, useNamespace, useZIndex } from '@ace-comic/hooks'
import { useAcPortalAttrs } from '../_internal/portal'
import {
  RekaToastAction,
  RekaToastClose,
  RekaToastDescription,
  RekaToastProvider,
  RekaToastRoot,
  RekaToastTitle,
  RekaToastViewport,
} from '../_internal/reka'
import {
  createComicFeedback,
  registerClientToastBus,
  unregisterClientToastBus,
} from './toast-bus'
import { AC_TOAST_KEY, type AcToastProps } from './toast.types'

defineOptions({
  name: 'AcToast',
  inheritAttrs: false,
})

const { duration = 3500, position = 'bottom-end' } = defineProps<AcToastProps>()
const bus = createComicFeedback()
provide(AC_TOAST_KEY, bus)

onMounted(() => {
  registerClientToastBus(bus)
})

onBeforeUnmount(() => {
  unregisterClientToastBus(bus)
})

const ns = useNamespace('toast')
const locale = useLocale()
const portalAttrs = useAcPortalAttrs()
const zIndex = useZIndex('toast')

const viewportClass = computed(() => [ns.e('viewport'), ns.e(`viewport--${position}`)])
</script>

<template>
  <RekaToastProvider :duration="duration">
    <slot />
    <RekaToastRoot
      v-for="item in bus.items.value"
      :key="item.id"
      :open="item.open"
      :duration="item.duration ?? duration"
      :class="[ns.e('item'), item.tone ? ns.e(`item--${item.tone}`) : undefined]"
      v-bind="portalAttrs"
      @update:open="
        (open: boolean) => {
          if (!open) bus.dismiss(item.id)
        }
      "
    >
      <div :class="ns.e('body')">
        <RekaToastTitle :class="ns.e('title')">{{ item.title }}</RekaToastTitle>
        <RekaToastDescription v-if="item.description" :class="ns.e('description')">
          {{ item.description }}
        </RekaToastDescription>
      </div>
      <div :class="ns.e('actions')">
        <RekaToastAction
          v-if="item.actionLabel"
          :class="ns.e('action')"
          :alt-text="item.actionLabel"
          @click="item.onAction?.()"
        >
          {{ item.actionLabel }}
        </RekaToastAction>
        <RekaToastClose :class="ns.e('close')" :aria-label="locale.dialogClose">×</RekaToastClose>
      </div>
    </RekaToastRoot>
    <RekaToastViewport :class="viewportClass" :style="{ zIndex }" v-bind="portalAttrs" />
  </RekaToastProvider>
</template>

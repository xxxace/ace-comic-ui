<script setup lang="ts">
import { computed, provide, toRef, useAttrs } from 'vue'
import { AC_CONFIG_KEY, useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import type { AcConfigProviderProps } from './config-provider.types'

defineOptions({
  name: 'AcConfigProvider',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcConfigProviderProps>(), {
  theme: 'light',
  preset: 'default',
  motion: 'full',
  mood: 'balanced',
  dir: 'ltr',
  locale: 'zh-CN',
  messages: undefined,
  zIndexBase: 0,
  teleportTo: undefined,
  impactFlash: true,
  impactFlashCooldownMs: 1000,
  soundAdapter: undefined,
})

const attrs = useAttrs()
const ns = useNamespace('config-provider')

provide(AC_CONFIG_KEY, {
  theme: toRef(props, 'theme'),
  preset: toRef(props, 'preset'),
  motion: toRef(props, 'motion'),
  mood: toRef(props, 'mood'),
  dir: toRef(props, 'dir'),
  locale: toRef(props, 'locale'),
  messages: toRef(props, 'messages'),
  zIndexBase: toRef(props, 'zIndexBase'),
  teleportTo: toRef(props, 'teleportTo'),
  impactFlash: toRef(props, 'impactFlash'),
  impactFlashCooldownMs: toRef(props, 'impactFlashCooldownMs'),
  soundAdapter: props.soundAdapter,
})

const mergedAttrs = computed(() =>
  mergePtAttrs(
    {
      class: ns.b(),
      'data-theme': props.theme,
      'data-ac-preset': props.preset,
      'data-ac-motion': props.motion,
      'data-ac-mood': props.mood,
      dir: props.dir,
    },
    attrs,
  ),
)
</script>

<template>
  <div v-bind="mergedAttrs">
    <slot />
  </div>
</template>

<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import type { AcPanelProps } from './panel.types'

defineOptions({
  name: 'AcPanel',
  inheritAttrs: false,
})

const {
  as = 'div',
  variant = 'default',
  padding = 'md',
  radius = 'md',
  shadow = 'md',
  halftone = 'none',
  tilt = 'none',
  bordered = true,
  pt,
} = defineProps<AcPanelProps>()

const attrs = useAttrs()
const ns = useNamespace('panel')

const rootAttrs = computed(() =>
  mergePtAttrs(
    {
      class: [
        ns.b(),
        ns.m(variant),
        ns.m(`pad-${padding}`),
        ns.m(`radius-${radius}`),
        ns.m(`shadow-${shadow}`),
        halftone !== 'none' ? ns.m(`halftone-${halftone}`) : undefined,
        tilt !== 'none' ? ns.m(`tilt-${tilt}`) : undefined,
        ns.is('borderless', !bordered),
      ],
      'data-variant': variant,
      'data-halftone': halftone,
    },
    pt?.root,
    attrs,
  ),
)

const bodyAttrs = computed(() => mergePtAttrs({ class: ns.e('body') }, pt?.body))
</script>

<template>
  <component :is="as" v-bind="rootAttrs">
    <div v-bind="bodyAttrs">
      <slot />
    </div>
  </component>
</template>

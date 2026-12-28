<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import type { AcCardProps } from './card.types'

defineOptions({
  name: 'AcCard',
  inheritAttrs: false,
})

const {
  as = 'article',
  variant = 'default',
  screentone = 'none',
  interactive = false,
  title,
  subtitle,
  pt,
} = defineProps<AcCardProps>()

const attrs = useAttrs()
const ns = useNamespace('card')

const rootAttrs = computed(() =>
  mergePtAttrs(
    {
      class: [
        ns.b(),
        ns.m(variant),
        screentone !== 'none' ? ns.m(`screentone-${screentone}`) : undefined,
        ns.is('interactive', interactive),
      ],
      'data-variant': variant,
    },
    pt?.root,
    attrs,
  ),
)

const headerAttrs = computed(() => mergePtAttrs({ class: ns.e('header') }, pt?.header))
const mediaAttrs = computed(() => mergePtAttrs({ class: ns.e('media') }, pt?.media))
const bodyAttrs = computed(() => mergePtAttrs({ class: ns.e('body') }, pt?.body))
const footerAttrs = computed(() => mergePtAttrs({ class: ns.e('footer') }, pt?.footer))
</script>

<template>
  <component :is="as" v-bind="rootAttrs">
    <div v-if="$slots.media" v-bind="mediaAttrs">
      <slot name="media" />
    </div>
    <header v-if="title || subtitle || $slots.header" v-bind="headerAttrs">
      <slot name="header">
        <div :class="ns.e('titles')">
          <h3 v-if="title" :class="ns.e('title')">{{ title }}</h3>
          <p v-if="subtitle" :class="ns.e('subtitle')">{{ subtitle }}</p>
        </div>
        <slot name="extra" />
      </slot>
    </header>
    <div v-bind="bodyAttrs">
      <slot />
    </div>
    <footer v-if="$slots.footer" v-bind="footerAttrs">
      <slot name="footer" />
    </footer>
  </component>
</template>

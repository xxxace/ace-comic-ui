<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import AcFxTearSplit from '../_internal/comic-fx/TearSplit.vue'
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
  removable = false,
  torn = false,
  collapsed = false,
  sfx,
  undoLabel,
  removedLabel,
  pt,
} = defineProps<AcCardProps>()

const emit = defineEmits<{
  undo: []
}>()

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
  <AcFxTearSplit
    v-if="removable"
    :torn="torn"
    :collapsed="collapsed"
    :sfx="sfx"
    :undo-label="undoLabel"
    :removed-label="removedLabel"
    @undo="emit('undo')"
  >
    <template #snapshot>
      <slot name="snapshot">
        <div
          :class="[
            ns.b(),
            ns.m(variant),
            screentone !== 'none' ? ns.m(`screentone-${screentone}`) : undefined,
            ns.e('facsimile'),
          ]"
        >
          <div v-if="title || subtitle" :class="ns.e('header')">
            <div :class="ns.e('titles')">
              <span v-if="title" :class="ns.e('title')">{{ title }}</span>
              <span v-if="subtitle" :class="ns.e('subtitle')">{{ subtitle }}</span>
            </div>
          </div>
          <div :class="ns.e('body')">
            <span :class="ns.e('skel-line')" />
            <span :class="[ns.e('skel-line'), ns.e('skel-line--short')]" />
          </div>
          <div v-if="$slots.footer" :class="ns.e('footer')">
            <span :class="ns.e('skel-chip')" />
          </div>
        </div>
      </slot>
    </template>
    <template v-if="$slots['snapshot-left']" #snapshot-left>
      <slot name="snapshot-left" />
    </template>
    <template v-if="$slots['snapshot-right']" #snapshot-right>
      <slot name="snapshot-right" />
    </template>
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
  </AcFxTearSplit>

  <component :is="as" v-else v-bind="rootAttrs">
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

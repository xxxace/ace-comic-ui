<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import type { AcSpeechBubbleProps } from './speech-bubble.types'

defineOptions({
  name: 'AcSpeechBubble',
  inheritAttrs: false,
})

const {
  variant = 'speech',
  tone = 'default',
  tail = 'bottom-start',
  shadow = 'sm',
  speaker,
  as = 'div',
  pt,
} = defineProps<AcSpeechBubbleProps>()

const attrs = useAttrs()
const ns = useNamespace('speech-bubble')

const showTail = computed(() => variant !== 'narration' && tail !== 'none')

const rootAttrs = computed(() =>
  mergePtAttrs(
    {
      class: [
        ns.b(),
        ns.m(variant),
        ns.m(tone),
        ns.m(`shadow-${shadow}`),
        showTail.value ? ns.m(`tail-${tail}`) : undefined,
      ],
      'data-variant': variant,
      'data-tone': tone,
      'data-tail': showTail.value ? tail : 'none',
    },
    pt?.root,
    attrs,
  ),
)

const speakerAttrs = computed(() => mergePtAttrs({ class: ns.e('speaker') }, pt?.speaker))
const bodyAttrs = computed(() => mergePtAttrs({ class: ns.e('body') }, pt?.body))
const tailAttrs = computed(() =>
  mergePtAttrs({ class: ns.e('tail'), 'aria-hidden': 'true' }, pt?.tail),
)
</script>

<template>
  <component :is="as" v-bind="rootAttrs">
    <span v-if="speaker || $slots.speaker" v-bind="speakerAttrs">
      <slot name="speaker">{{ speaker }}</slot>
    </span>
    <div v-bind="bodyAttrs">
      <slot />
      <span v-if="showTail" v-bind="tailAttrs" />
    </div>
  </component>
</template>

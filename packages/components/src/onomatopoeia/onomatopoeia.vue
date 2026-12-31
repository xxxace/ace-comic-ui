<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import type { AcOnomatopoeiaProps } from './onomatopoeia.types'

defineOptions({
  name: 'AcOnomatopoeia',
  inheritAttrs: false,
})

const {
  text,
  tone = 'ink',
  size = 'md',
  tilted = true,
  pop = false,
  mode = 'pop',
  items,
  slash = false,
  droplets = false,
  fadeMode = 'none',
  fadeCurve = 'hero',
  fadeDurationMs = 1333,
  decorative = true,
  pt,
} = defineProps<AcOnomatopoeiaProps>()

const attrs = useAttrs()
const ns = useNamespace('onomatopoeia')

const hasArrayItems = computed(
  () => (mode === 'echo' || mode === 'arc-stamp') && Boolean(items?.length),
)

const isMultiLatin = computed(() => {
  if (!text) return false
  return (
    /^[A-Za-z0-9!?.,\s\-_]+$/.test(text.trim()) && text.trim().replace(/[^A-Za-z]/g, '').length >= 2
  )
})

// Suppress diagonal blade slash on small sizes & multi-letter Latin glyphs where counters collapse.
const showSlash = computed(() => slash && size !== 'sm' && !isMultiLatin.value)

const rootAttrs = computed(() =>
  mergePtAttrs(
    {
      class: [
        ns.b(),
        ns.m(tone),
        ns.m(size),
        ns.m(mode),
        ns.is('tilted', tilted),
        ns.is('pop', pop),
        ns.is('latin', isMultiLatin.value),
        ns.is('two-stage', fadeMode === 'two-stage'),
        ns.is('short-curve', fadeMode === 'two-stage' && fadeCurve === 'short'),
      ],
      'aria-hidden': decorative ? 'true' : undefined,
      'data-tone': tone,
      'data-mode': mode,
      style: fadeMode === 'two-stage' ? { '--ac-sfx-life': `${fadeDurationMs}ms` } : undefined,
    },
    pt?.root,
    attrs,
  ),
)

const textAttrs = computed(() => mergePtAttrs({ class: [ns.e('text'), ns.e('live')] }, pt?.text))
</script>

<template>
  <span v-if="hasArrayItems" v-bind="rootAttrs">
    <span
      v-for="(item, idx) in items"
      :key="idx"
      :class="[
        ns.e('echo-item'),
        item.tone ? ns.m(item.tone) : undefined,
        item.size ? ns.m(item.size) : undefined,
      ]"
      :style="{
        '--ac-echo-x': `${item.offsetX ?? 0}px`,
        '--ac-echo-y': `${item.offsetY ?? 0}px`,
        '--ac-echo-rot': `${item.rotateDeg ?? 0}deg`,
        '--ac-echo-scale': String(item.scale ?? 1),
        '--ac-echo-delay': `${item.delayMs ?? idx * 60}ms`,
      }"
    >
      <span :class="ns.e('text')">{{ item.text }}</span>
    </span>
  </span>

  <span v-else-if="text || $slots.default" v-bind="rootAttrs">
    <span v-if="droplets" :class="[ns.e('drops'), ns.e('drops--start')]" aria-hidden="true">
      <span :class="ns.e('drop')" />
      <span :class="[ns.e('drop'), ns.e('drop--sm')]" />
    </span>

    <span :class="ns.e('stack')">
      <!-- Pre-painted live layer -->
      <span v-bind="textAttrs">
        <slot>{{ text }}</slot>
      </span>
      <!-- Pre-painted muted charcoal twin layer for zero-repaint opacity greyout -->
      <span
        v-if="fadeMode === 'two-stage'"
        :class="[ns.e('text'), ns.e('muted-twin')]"
        aria-hidden="true"
      >
        <slot>{{ text }}</slot>
      </span>
      <span v-if="showSlash" :class="ns.e('slash')" aria-hidden="true" />
    </span>

    <span v-if="droplets" :class="[ns.e('drops'), ns.e('drops--end')]" aria-hidden="true">
      <span :class="ns.e('drop')" />
      <span :class="[ns.e('drop'), ns.e('drop--sm')]" />
    </span>
  </span>
</template>

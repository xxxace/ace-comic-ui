<script setup lang="ts">
import { computed, useAttrs, watch } from 'vue'
import { useLocale, useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import { useMicroFx } from '../_internal/comic-fx/useMicroFx'
import { RekaProgressIndicator, RekaProgressRoot } from '../_internal/reka'
import { AcOnomatopoeia, type AcOnomatopoeiaTone } from '../onomatopoeia'
import type { AcProgressProps } from './progress.types'

defineOptions({
  name: 'AcProgress',
  inheritAttrs: false,
})

const {
  value = 0,
  max = 100,
  tone = 'ink',
  striped = false,
  label,
  showValue = false,
  sfx = false,
  pt,
} = defineProps<AcProgressProps>()

const attrs = useAttrs()
const locale = useLocale()
const ns = useNamespace('progress')
const microFx = useMicroFx({ durationMs: 620 })

const percent = computed(() => {
  const safeMax = max > 0 ? max : 100
  return Math.max(0, Math.min(100, Math.round((value / safeMax) * 100)))
})

const sfxText = computed(() => {
  if (typeof sfx === 'string' && sfx !== '' && sfx !== 'auto') return sfx
  if (sfx === true || sfx === 'auto') return locale.value.sfx.full
  return ''
})

const sfxTone = computed<AcOnomatopoeiaTone>(() => (tone === 'success' ? 'primary' : tone))

watch(percent, (now, prev) => {
  if (now >= 100 && prev < 100) {
    microFx.trigger()
  } else if (now < 100 && prev >= 100) {
    microFx.cancel()
  }
})

const rootAttrs = computed(() =>
  mergePtAttrs({ class: [ns.b(), ns.m(tone), ns.is('striped', striped)] }, pt?.root, attrs),
)
</script>

<template>
  <div v-bind="rootAttrs">
    <div :class="ns.e('bar')">
      <RekaProgressRoot :model-value="value" :max="max" :class="ns.e('track')" v-bind="pt?.track">
        <RekaProgressIndicator
          :class="ns.e('indicator')"
          :style="{ transform: `translateX(-${100 - percent}%)` }"
          v-bind="pt?.indicator"
        />
      </RekaProgressRoot>
      <span
        v-if="microFx.active.value"
        :key="`fx-${microFx.seq.value}`"
        :class="[ns.e('fx'), 'ac-fx-stage']"
        aria-hidden="true"
      >
        <svg :class="ns.e('ticks')" viewBox="0 0 28 38" width="28" height="38" fill="none">
          <polygon points="4,13 21,3 8,16" fill="var(--ac-progress-fill)" />
          <polygon points="6,17.5 26,19 6,20.5" fill="var(--ac-color-ink)" />
          <polygon points="4,25 21,35 8,22" fill="var(--ac-progress-fill)" />
        </svg>
      </span>
      <span
        v-if="microFx.active.value && sfxText"
        :key="`sfx-ghost-${microFx.seq.value}`"
        :class="[ns.e('sfx-ghost'), 'ac-fx-stage']"
        aria-hidden="true"
      >
        <AcOnomatopoeia
          :text="sfxText"
          size="md"
          tone="secondary"
          :slash="false"
          :droplets="false"
          fade-mode="none"
          decorative
        />
      </span>
      <span
        v-if="microFx.active.value && sfxText"
        :key="`sfx-${microFx.seq.value}`"
        :class="[ns.e('sfx'), 'ac-fx-stage']"
        aria-hidden="true"
      >
        <AcOnomatopoeia
          :text="sfxText"
          size="md"
          :tone="sfxTone"
          :slash="false"
          :droplets="false"
          fade-mode="none"
          decorative
        />
      </span>
    </div>
    <div v-if="label || showValue" :class="ns.e('meta')" v-bind="pt?.meta">
      <span>{{ label }}</span>
      <span v-if="showValue">{{ percent }}%</span>
    </div>
  </div>
</template>

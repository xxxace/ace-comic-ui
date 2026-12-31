<script setup lang="ts">
import { computed, useAttrs, watch } from 'vue'
import { useLocale, useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import { useMicroFx } from '../_internal/comic-fx/useMicroFx'
import { AcOnomatopoeia } from '../onomatopoeia'
import type { AcLikeButtonProps } from './like-button.types'

defineOptions({
  name: 'AcLikeButton',
  inheritAttrs: false,
})

const {
  count = 0,
  disabled = false,
  ariaLabel = 'Like',
  sfx = false,
  pt,
} = defineProps<AcLikeButtonProps>()
const liked = defineModel<boolean>({ default: false })
const attrs = useAttrs()
const locale = useLocale()
const ns = useNamespace('like-button')
const microFx = useMicroFx({ durationMs: 560, disabled: () => disabled })

const sfxText = computed(() => {
  if (typeof sfx === 'string' && sfx !== '' && sfx !== 'auto') return sfx
  if (sfx === true || sfx === 'auto') return locale.value.sfx.pop
  return ''
})

function handleClick() {
  if (disabled) return
  const next = !liked.value
  liked.value = next
  if (next) {
    microFx.trigger()
  } else {
    microFx.cancel()
  }
}

watch(liked, (now, prev) => {
  if (now && !prev) {
    if (!microFx.active.value) microFx.trigger()
  } else if (!now && prev) {
    microFx.cancel()
  }
})

const displayCount = computed(() => count + (liked.value ? 1 : 0))
const rootAttrs = computed(() =>
  mergePtAttrs(
    {
      type: 'button',
      class: [ns.b(), ns.is('liked', liked.value)],
      'aria-pressed': liked.value,
      'aria-label': ariaLabel,
      disabled: disabled || undefined,
      onClick: handleClick,
    },
    pt?.root,
    attrs,
  ),
)
</script>

<template>
  <button v-bind="rootAttrs">
    <span
      v-if="microFx.active.value && sfxText"
      :key="`sfx-ghost-${microFx.seq.value}`"
      :class="[ns.e('sfx-ghost'), 'ac-fx-stage']"
      aria-hidden="true"
    >
      <AcOnomatopoeia
        :text="sfxText"
        size="sm"
        tone="ink"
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
        size="sm"
        tone="impact"
        :slash="false"
        :droplets="false"
        fade-mode="none"
        decorative
      />
    </span>
    <span :class="ns.e('icon-wrap')">
      <span
        v-if="microFx.active.value"
        :key="`fx-${microFx.seq.value}`"
        :class="[ns.e('fx'), 'ac-fx-stage']"
        aria-hidden="true"
      >
        <svg :class="ns.e('sparks')" viewBox="0 0 64 64" width="64" height="64" fill="none">
          <polygon points="32,16 29.5,2 34.5,2" fill="var(--ac-color-impact)" />
          <polygon points="45,23 58,14 48,27" fill="var(--ac-color-secondary)" />
          <polygon points="45,41 58,50 48,37" fill="var(--ac-color-impact)" />
          <polygon points="32,48 29.5,62 34.5,62" fill="var(--ac-color-impact)" />
          <polygon points="19,41 6,50 16,37" fill="var(--ac-color-secondary)" />
          <polygon points="19,23 6,14 16,27" fill="var(--ac-color-impact)" />
        </svg>
      </span>
      <span :class="ns.e('icon')" aria-hidden="true" v-bind="pt?.icon">
        <svg viewBox="0 0 20 20" width="18" height="18" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M10 17.2s-6.5-4.1-7.8-7.9C1.3 6.5 3.1 3.5 6 3.5c1.7 0 3.1.9 4 2.2.9-1.3 2.3-2.2 4-2.2 2.9 0 4.7 3 3.8 5.8-1.3 3.8-7.8 7.9-7.8 7.9z"
            :fill="liked ? 'currentColor' : 'none'"
            stroke="currentColor"
            stroke-width="2"
            stroke-linejoin="round"
          />
        </svg>
      </span>
    </span>
    <span :class="ns.e('count')" v-bind="pt?.count">{{ displayCount }}</span>
  </button>
</template>

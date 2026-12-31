<script setup lang="ts">
import { computed, onDeactivated, onScopeDispose, ref, useAttrs, watch } from 'vue'
import { useFormField, useLocale, useNamespace, useReducedMotion } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import {
  RekaSliderRange,
  RekaSliderRoot,
  RekaSliderThumb,
  RekaSliderTrack,
} from '../_internal/reka'
import { AcOnomatopoeia } from '../onomatopoeia'
import type { AcSliderProps } from './slider.types'

defineOptions({
  name: 'AcSlider',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcSliderProps>(), {
  min: 0,
  max: 100,
  step: 1,
  sfx: false,
  disabled: undefined,
})

const model = defineModel<number[]>({ default: () => [40] })
const attrs = useAttrs()
const field = useFormField()
const locale = useLocale()
const reduced = useReducedMotion()
const ns = useNamespace('slider')

const isDisabled = computed(() => Boolean(props.disabled ?? field?.disabled))
const ratio = computed(() => {
  const val = model.value[0] ?? props.min
  const span = Math.max(1, props.max - props.min)
  return Math.max(0, Math.min(1, (val - props.min) / span))
})
const isTurbo = computed(() => model.value.length === 1 && ratio.value >= 0.85)
const sfxEnabled = computed(
  () =>
    props.sfx === true ||
    props.sfx === 'auto' ||
    (typeof props.sfx === 'string' && props.sfx !== ''),
)

// Interaction-only SFX with trailing afterimage decay (never stuck idle!)
const sfxText = ref('')
const sfxMode = ref<'drag' | 'turbo'>('drag')
const sfxSeq = ref(0)
let sfxTimer: ReturnType<typeof setTimeout> | undefined
let lastVal = model.value[0] ?? props.min
let lastTime = 0

function clearSfxTimer() {
  if (sfxTimer !== undefined) {
    clearTimeout(sfxTimer)
    sfxTimer = undefined
  }
}

function triggerSfx(mode: 'drag' | 'turbo') {
  if (!sfxEnabled.value || isDisabled.value || reduced.value) return
  clearSfxTimer()
  sfxMode.value = mode
  if (typeof props.sfx === 'string' && props.sfx !== 'auto') {
    sfxText.value = props.sfx
  } else {
    sfxText.value = mode === 'turbo' ? locale.value.sfx.overdrive : locale.value.sfx.whoosh
  }
  sfxSeq.value += 1
  const dur = mode === 'turbo' ? 620 : 480
  sfxTimer = setTimeout(() => {
    sfxText.value = ''
    sfxTimer = undefined
  }, dur)
}

watch(
  () => model.value[0],
  (next) => {
    const val = next ?? props.min
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now()
    const dt = lastTime > 0 ? Math.max(16, now - lastTime) : 100
    const span = Math.max(1, props.max - props.min)
    const speed = Math.abs(val - lastVal) / span / (dt / 1000)
    const crossedTurbo = lastVal < props.min + span * 0.85 && val >= props.min + span * 0.85
    lastVal = val
    lastTime = now

    if (crossedTurbo) {
      triggerSfx('turbo')
    } else if (speed > 0.35 && dt < 260) {
      triggerSfx('drag')
    }
  },
)

onDeactivated(clearSfxTimer)
onScopeDispose(clearSfxTimer)

const rootAttrs = computed(() =>
  mergePtAttrs(
    {
      class: [ns.b(), ns.is('turbo', isTurbo.value)],
      min: props.min,
      max: props.max,
      step: props.step,
      name: props.name ?? field?.name,
      disabled: isDisabled.value || undefined,
    },
    props.pt?.root,
    attrs,
  ),
)
</script>

<template>
  <RekaSliderRoot
    :model-value="model"
    v-bind="rootAttrs"
    @update:model-value="(next) => (model = next ?? [])"
  >
    <RekaSliderTrack :class="ns.e('track')" v-bind="props.pt?.track">
      <RekaSliderRange :class="ns.e('range')" v-bind="props.pt?.range" />
    </RekaSliderTrack>
    <span
      v-if="sfxText"
      :key="`sfx-${sfxSeq}`"
      :class="[ns.e('sfx'), ns.is(sfxMode), 'ac-fx-stage']"
      :style="{ insetInlineStart: `${Math.round(ratio * 100)}%` }"
      aria-hidden="true"
    >
      <span :class="ns.e('sfx-ghost')" aria-hidden="true">
        <AcOnomatopoeia
          :text="sfxText"
          tone="ink"
          size="sm"
          :slash="false"
          :droplets="false"
          fade-mode="none"
          decorative
        />
      </span>
      <AcOnomatopoeia
        :text="sfxText"
        :tone="sfxMode === 'turbo' ? 'impact' : 'secondary'"
        :size="sfxMode === 'turbo' ? 'md' : 'sm'"
        :slash="false"
        :droplets="sfxMode === 'turbo'"
        fade-mode="two-stage"
        fade-curve="short"
        :fade-duration-ms="sfxMode === 'turbo' ? 620 : 480"
        decorative
      />
    </span>
    <RekaSliderThumb
      v-for="(_, index) in model"
      :key="index"
      :class="ns.e('thumb')"
      :aria-label="props.ariaLabel"
      v-bind="props.pt?.thumb"
    />
  </RekaSliderRoot>
</template>

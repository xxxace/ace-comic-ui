<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import { useMotionPhase } from '../_internal/comic-fx/useMotionPhase'
import AcFxStarburst from '../_internal/comic-fx/Starburst.vue'
import AcFxCloudPuff from '../_internal/comic-fx/CloudPuff.vue'
import AcFxCelDebris from '../_internal/comic-fx/CelDebris.vue'
import AcFxImpactFrame from '../_internal/comic-fx/ImpactFrame.vue'
import { AcOnomatopoeia } from '../onomatopoeia'
import type { AcImpactBurstExpose, AcImpactBurstProps } from './impact-burst.types'

defineOptions({
  name: 'AcImpactBurst',
  inheritAttrs: false,
})

const {
  tone = 'impact',
  intensity = 'md',
  shape = 'pill',
  tier = 'hero',
  triggerOnClick = true,
  sfx,
  sfxPlacement = 'top',
  puffs = true,
  shards = true,
  flyingDashes = true,
  slash = true,
  droplets = true,
  impactFrame = false,
  seed = 7,
  disabled = false,
  pt,
} = defineProps<AcImpactBurstProps>()

const emit = defineEmits<{
  burst: [count: number]
}>()

const attrs = useAttrs()
const ns = useNamespace('impact-burst')

const motion = useMotionPhase({
  tier: () => tier,
  impactFrame: () => impactFrame,
  disabled: () => disabled,
})

const fxDurationMs = computed(() => (tier === 'feedback' ? 560 : 1333))
const debrisSpread = computed(() => (intensity === 'sm' ? 0.72 : intensity === 'lg' ? 1.18 : 1))
const puffSize = computed(() => (intensity === 'sm' ? 'sm' : intensity === 'lg' ? 'lg' : 'md'))
const sfxSize = computed(() => (tier === 'feedback' || intensity === 'sm' ? 'md' : 'lg'))

function fire(opts: { userInitiated?: boolean; repeat?: boolean } = {}) {
  if (disabled) return
  if (opts.repeat) return
  const ok = motion.trigger(opts)
  if (ok) emit('burst', motion.seq.value)
}

function trigger() {
  fire({ userInitiated: false })
}

function onRootClick(event: MouseEvent) {
  if (!triggerOnClick) return
  fire({ userInitiated: event.isTrusted })
}

const NON_TRIGGER_TARGETS =
  'button, a[href], input, textarea, select, summary, [contenteditable="true"], [role="button"], [role="textbox"], [role="slider"]'

function onRootKeydown(event: KeyboardEvent) {
  if (!triggerOnClick || event.repeat) return
  if (event.key !== 'Enter' && event.key !== ' ') return
  // Native interactive controls dispatch their own click; never double-fire or hijack typing.
  const target = event.target as HTMLElement | null
  if (target?.closest?.(NON_TRIGGER_TARGETS)) return
  fire({ userInitiated: true, repeat: event.repeat })
}

const sfxTone = computed(() => (tone === 'impact' || tone === 'secondary' ? 'ink' : tone))

const rootAttrs = computed(() =>
  mergePtAttrs(
    {
      class: [
        ns.b(),
        ns.m(tone),
        ns.m(intensity),
        ns.m(`shape-${shape}`),
        ns.m(`sfx-${sfxPlacement}`),
        ns.is('bursting', motion.isFxVisible.value),
      ],
      'data-tone': tone,
      ...motion.phaseAttrs.value,
      style: {
        ...motion.styleVars.value,
        '--ac-fx-burst-dur': `calc(${fxDurationMs.value}ms * var(--ac-fx-time-scale, 1))`,
        '--ac-fx-puff-dur': `calc(${fxDurationMs.value}ms * var(--ac-fx-time-scale, 1))`,
        '--ac-fx-debris-dur': `calc(${fxDurationMs.value}ms * var(--ac-fx-time-scale, 1))`,
      },
      onClick: onRootClick,
      onKeydown: onRootKeydown,
    },
    pt?.root,
    attrs,
  ),
)

const stageAttrs = computed(() =>
  mergePtAttrs({ class: [ns.e('stage'), 'ac-fx-stage'], 'aria-hidden': 'true' }, pt?.stage),
)
const sfxAttrs = computed(() =>
  mergePtAttrs({ class: ns.e('sfx'), 'aria-hidden': 'true' }, pt?.sfx),
)

defineExpose<AcImpactBurstExpose>({
  trigger,
  cancel: () => motion.cancel('settled'),
  reset: () => motion.reset(),
})
</script>

<template>
  <span v-bind="rootAttrs">
    <!-- Plane 0: Back FX stage (4-layer Starburst, shockwaves, speedlines, flash & back debris + sparks). -->
    <span v-if="motion.isFxVisible.value" :key="`back-${motion.seq.value}`" v-bind="stageAttrs">
      <AcFxImpactFrame :active="motion.isImpactFlashing.value" scope="local" />
      <AcFxStarburst :shape="shape" :tone="tone" :flying-dashes="flyingDashes" :seed="seed" />
      <AcFxCelDebris v-if="shards" plane="back" :count="10" :seed="seed" :spread="debrisSpread" />
    </span>

    <!-- Plane 1: Sculpted pair of morphing comic CloudPuffs (clean restraint, zero balloon clutter). -->
    <span
      v-if="motion.isFxVisible.value && puffs"
      :key="`puffs-${motion.seq.value}`"
      :class="[ns.e('puffs'), 'ac-fx-stage']"
      aria-hidden="true"
    >
      <AcFxCloudPuff :class="ns.e('puff-left')" side="left" :size="puffSize" />
      <AcFxCloudPuff :class="ns.e('puff-right')" side="right" :size="puffSize" />
    </span>

    <!-- Plane 2: Persistent opaque control content (NEVER keyed, 100% readable above rays & puffs). -->
    <span :class="ns.e('content')">
      <slot />
    </span>

    <!-- Plane 1b: Subtle corner-only foreground debris grazing outer rim below content z:2. -->
    <span
      v-if="motion.isFxVisible.value && shards"
      :key="`front-${motion.seq.value}`"
      :class="[ns.e('front'), 'ac-fx-stage']"
      aria-hidden="true"
    >
      <AcFxCelDebris plane="front" :count="10" :seed="seed" :spread="debrisSpread" />
    </span>

    <!-- Plane 4: Giant SFX sticker slamming over upper rim with 12-dir cutout halo & two-stage greyout. -->
    <span
      v-if="motion.isFxVisible.value && (sfx || $slots.sfx)"
      :key="`sfx-${motion.seq.value}`"
      v-bind="sfxAttrs"
    >
      <AcOnomatopoeia
        v-if="$slots.sfx"
        :tone="sfxTone"
        :size="sfxSize"
        :slash="slash"
        :droplets="droplets"
        fade-mode="two-stage"
        :fade-duration-ms="fxDurationMs"
        decorative
      >
        <slot name="sfx" />
      </AcOnomatopoeia>
      <AcOnomatopoeia
        v-else
        :text="sfx"
        :tone="sfxTone"
        :size="sfxSize"
        :slash="slash"
        :droplets="droplets"
        fade-mode="two-stage"
        :fade-duration-ms="fxDurationMs"
        decorative
      />
    </span>
  </span>
</template>

<script setup lang="ts">
import { computed, onMounted, useAttrs, watch } from 'vue'
import { useLocale, useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import { useMotionPhase } from '../_internal/comic-fx/useMotionPhase'
import AcFxHalftoneVessel from '../_internal/comic-fx/HalftoneVessel.vue'
import AcFxStarburst from '../_internal/comic-fx/Starburst.vue'
import AcFxCelDebris from '../_internal/comic-fx/CelDebris.vue'
import { AcOnomatopoeia } from '../onomatopoeia'
import type { AcResultProps } from './result.types'

defineOptions({
  name: 'AcResult',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcResultProps>(), {
  status: 'success',
  fx: 'quiet',
})
const attrs = useAttrs()
const locale = useLocale()
const ns = useNamespace('result')

const motion = useMotionPhase({
  tier: 'result',
  disabled: () => props.fx !== 'hero',
})

onMounted(() => {
  if (props.fx === 'hero') motion.trigger({ userInitiated: false })
})

watch(
  () => [props.fx, props.status] as const,
  ([fx]) => {
    if (fx === 'hero') motion.trigger({ userInitiated: false })
    else motion.reset()
  },
)

const burstTone = computed(() => {
  if (props.status === 'error') return 'impact'
  if (props.status === 'success') return 'result'
  return 'primary'
})

const resolvedSfx = computed(() => {
  if (!props.sfx) return ''
  if (props.sfx === true || props.sfx === 'auto') return locale.value.sfx.complete
  return props.sfx
})

const rootAttrs = computed(() =>
  mergePtAttrs(
    {
      class: [ns.b(), ns.m(props.status), ns.is('hero', props.fx === 'hero')],
      ...motion.phaseAttrs.value,
    },
    props.pt?.root,
    attrs,
  ),
)
</script>

<template>
  <div v-bind="rootAttrs">
    <div :class="ns.e('badge')" aria-hidden="true" v-bind="props.pt?.badge">
      <AcFxHalftoneVessel :size="92" :tone="props.status">
        <template #fx>
          <div
            v-if="props.fx === 'hero' && motion.isFxVisible.value"
            :key="`res-fx-${motion.seq.value}`"
            :class="[ns.e('fx'), 'ac-fx-stage']"
          >
            <svg
              :class="ns.e('echo-ring')"
              viewBox="0 0 120 120"
              fill="none"
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle
                cx="60"
                cy="60"
                r="48"
                stroke="currentColor"
                stroke-width="6"
                stroke-linecap="round"
                stroke-dasharray="78 36 52 36 46 54"
              />
              <circle
                cx="60"
                cy="60"
                r="42"
                stroke="var(--ac-color-ink)"
                stroke-width="2.5"
                stroke-linecap="round"
                stroke-dasharray="40 120 34 70"
                opacity="0.55"
              />
            </svg>
            <AcFxStarburst shape="circle" :tone="burstTone" :seed="13" />
            <AcFxCelDebris :count="8" plane="all" :seed="13" :spread="0.72" />
          </div>
          <span
            v-if="props.fx === 'hero' && motion.isFxVisible.value && resolvedSfx"
            :key="`res-sfx-${motion.seq.value}`"
            :class="[ns.e('sfx'), 'ac-fx-stage']"
          >
            <AcOnomatopoeia
              :text="resolvedSfx"
              tone="ink"
              size="lg"
              :slash="false"
              fade-mode="two-stage"
              fade-curve="hero"
              :fade-duration-ms="933"
              decorative
            />
          </span>
        </template>
        <svg
          :class="ns.e('svg')"
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            v-if="props.status === 'success'"
            :class="ns.e('path')"
            d="M11 25.5L20 34.5L37 14.5"
            stroke="currentColor"
            stroke-width="6.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <template v-else-if="props.status === 'error'">
            <path
              :class="ns.e('path')"
              d="M15 15L33 33M33 15L15 33"
              stroke="currentColor"
              stroke-width="6"
              stroke-linecap="round"
            />
          </template>
          <template v-else-if="props.status === 'warning'">
            <path
              :class="ns.e('path')"
              d="M24 12V28"
              stroke="currentColor"
              stroke-width="6.5"
              stroke-linecap="round"
            />
            <circle cx="24" cy="36.5" r="3.5" fill="currentColor" />
          </template>
          <template v-else>
            <circle cx="24" cy="13.5" r="3.5" fill="currentColor" />
            <path
              :class="ns.e('path')"
              d="M24 22V36"
              stroke="currentColor"
              stroke-width="6.5"
              stroke-linecap="round"
            />
          </template>
        </svg>
      </AcFxHalftoneVessel>
    </div>
    <h3 :class="ns.e('title')" v-bind="props.pt?.title">{{ props.title }}</h3>
    <p v-if="props.description" :class="ns.e('description')" v-bind="props.pt?.description">
      {{ props.description }}
    </p>
    <div v-if="$slots.extra" :class="ns.e('extra')" v-bind="props.pt?.extra">
      <slot name="extra" />
    </div>
  </div>
</template>

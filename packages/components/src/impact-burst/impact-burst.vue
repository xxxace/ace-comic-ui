<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useAttrs } from 'vue'
import { useNamespace, useReducedMotion } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import type { AcImpactBurstExpose, AcImpactBurstProps } from './impact-burst.types'

defineOptions({
  name: 'AcImpactBurst',
  inheritAttrs: false,
})

const {
  tone = 'impact',
  intensity = 'md',
  triggerOnClick = true,
  sfx,
  puffs = true,
  shards = true,
  disabled = false,
  pt,
} = defineProps<AcImpactBurstProps>()

const emit = defineEmits<{
  burst: [count: number]
}>()

const attrs = useAttrs()
const ns = useNamespace('impact-burst')
const reduced = useReducedMotion()

const burstSeq = ref(0)
const isBursting = ref(false)
let clearTimer: ReturnType<typeof setTimeout> | undefined

function clearBurstTimer() {
  if (clearTimer !== undefined) {
    clearTimeout(clearTimer)
    clearTimer = undefined
  }
}

function trigger() {
  if (disabled) return
  burstSeq.value += 1
  emit('burst', burstSeq.value)
  if (reduced.value) return
  clearBurstTimer()
  isBursting.value = true
  clearTimer = setTimeout(() => {
    isBursting.value = false
    clearTimer = undefined
  }, 640)
}

function onRootClick() {
  if (triggerOnClick) trigger()
}

onBeforeUnmount(() => {
  clearBurstTimer()
})

const rootAttrs = computed(() =>
  mergePtAttrs(
    {
      class: [ns.b(), ns.m(tone), ns.m(intensity), ns.is('bursting', isBursting.value)],
      'data-tone': tone,
      onClick: onRootClick,
    },
    pt?.root,
    attrs,
  ),
)

const stageAttrs = computed(() =>
  mergePtAttrs({ class: ns.e('stage'), 'aria-hidden': 'true' }, pt?.stage),
)
const sfxAttrs = computed(() =>
  mergePtAttrs({ class: ns.e('sfx'), 'aria-hidden': 'true' }, pt?.sfx),
)

const shardIndices = [1, 2, 3, 4, 5, 6] as const

defineExpose<AcImpactBurstExpose>({
  trigger,
})
</script>

<template>
  <span v-bind="rootAttrs">
    <span v-if="isBursting" :key="burstSeq" v-bind="stageAttrs">
      <span :class="ns.e('ring')" />
      <svg
        :class="ns.e('rays')"
        viewBox="0 0 320 180"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <!-- Outer comic ink spikes -->
        <polygon
          points="160,6 176,56 232,12 204,64 294,28 228,78 316,90 232,102 298,154 214,116 238,172 178,124 160,176 142,124 82,172 106,116 22,154 88,102 4,90 92,78 26,28 116,64 88,12 144,56"
          fill="var(--ac-burst-ink)"
        />
        <!-- Mid accent starburst -->
        <polygon
          points="160,24 172,62 214,28 194,70 264,46 218,82 288,90 218,98 268,136 202,108 214,154 172,118 160,158 148,118 106,154 118,108 52,136 102,98 32,90 102,82 56,46 126,70 106,28 148,62"
          fill="var(--ac-burst-primary)"
        />
        <!-- Inner secondary core burst -->
        <polygon
          points="160,44 170,70 198,48 186,76 234,64 202,86 246,90 202,94 234,116 186,104 198,132 170,110 160,136 150,110 122,132 134,104 86,116 118,94 74,90 118,86 86,64 134,76 122,48 150,70"
          fill="var(--ac-burst-secondary)"
        />
      </svg>

      <svg
        v-if="puffs"
        :class="[ns.e('puff'), ns.e('puff--left')]"
        viewBox="0 0 64 44"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M16 36h32a10 10 0 0 0 2-19.8A13 13 0 0 0 25 11a11 11 0 0 0-9 25z"
        />
      </svg>
      <svg
        v-if="puffs"
        :class="[ns.e('puff'), ns.e('puff--right')]"
        viewBox="0 0 64 44"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M16 36h32a10 10 0 0 0 2-19.8A13 13 0 0 0 25 11a11 11 0 0 0-9 25z"
        />
      </svg>

      <template v-if="shards">
        <span
          v-for="idx in shardIndices"
          :key="idx"
          :class="[ns.e('shard'), ns.e(`shard--${idx}`)]"
        />
      </template>
    </span>

    <span v-if="isBursting && (sfx || $slots.sfx)" :key="`sfx-${burstSeq}`" v-bind="sfxAttrs">
      <slot name="sfx">{{ sfx }}</slot>
    </span>

    <span :class="ns.e('content')">
      <slot />
    </span>
  </span>
</template>

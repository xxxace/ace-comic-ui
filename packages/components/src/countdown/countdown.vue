<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useLocale, useNamespace } from '@ace-comic/hooks'
import { useMicroFx } from '../_internal/comic-fx/useMicroFx'
import AcFxCloudPuff from '../_internal/comic-fx/CloudPuff.vue'
import { AcOnomatopoeia } from '../onomatopoeia'
import type { AcCountdownProps } from './countdown.types'

defineOptions({
  name: 'AcCountdown',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcCountdownProps>(), {
  initialSeconds: 12,
  sfx: 'auto',
})
const emit = defineEmits<{ finish: [] }>()
const locale = useLocale()
const remaining = ref(props.initialSeconds)
const running = ref(false)
let timer: ReturnType<typeof setInterval> | undefined
const ns = useNamespace('countdown')
const microFx = useMicroFx({ durationMs: 933 })

const formatted = computed(() => {
  const m = Math.floor(remaining.value / 60)
  const s = String(remaining.value % 60).padStart(2, '0')
  return `${m}:${s}`
})

const sfxText = computed(() => {
  if (props.sfx === false || props.sfx === '') return ''
  if (props.sfx === true || props.sfx === 'auto') return locale.value.sfx.alarm
  return props.sfx
})

function stop() {
  if (timer !== undefined) {
    clearInterval(timer)
    timer = undefined
  }
  running.value = false
}

function toggle() {
  if (running.value) {
    stop()
    return
  }
  if (remaining.value <= 0) remaining.value = props.initialSeconds
  running.value = true
  timer = setInterval(() => {
    if (remaining.value > 1) {
      remaining.value -= 1
    } else {
      remaining.value = 0
      stop()
      microFx.trigger()
      emit('finish')
    }
  }, 1000)
}

function addTen() {
  remaining.value += 10
}

function reset() {
  stop()
  microFx.cancel()
  remaining.value = props.initialSeconds
}

onBeforeUnmount(stop)
</script>

<template>
  <div :class="[ns.b(), ns.is('done', remaining === 0)]" v-bind="props.pt?.root">
    <span
      v-if="microFx.active.value"
      :key="microFx.seq.value"
      :class="[ns.e('fx'), 'ac-fx-stage']"
      aria-hidden="true"
    >
      <AcFxCloudPuff :class="ns.e('puff-left')" side="left" size="sm" />
      <AcFxCloudPuff :class="ns.e('puff-right')" side="right" size="sm" />
      <span v-if="sfxText" :class="ns.e('sfx')">
        <AcOnomatopoeia
          :text="sfxText"
          tone="impact"
          size="md"
          :slash="false"
          :droplets="true"
          fade-mode="two-stage"
          fade-curve="short"
          :fade-duration-ms="933"
          decorative
        />
      </span>
    </span>
    <div :class="ns.e('card')">
      <span :class="ns.e('time')" aria-live="off" v-bind="props.pt?.time">{{ formatted }}</span>
      <div :class="ns.e('actions')" v-bind="props.pt?.actions">
        <button type="button" :class="ns.e('btn')" @click="toggle">
          {{ running ? locale.countdownPause : locale.countdownStart }}
        </button>
        <button type="button" :class="ns.e('btn')" @click="addTen">
          {{ locale.countdownPlusTen }}
        </button>
        <button type="button" :class="ns.e('btn')" @click="reset">
          {{ locale.countdownReset }}
        </button>
      </div>
    </div>
  </div>
</template>

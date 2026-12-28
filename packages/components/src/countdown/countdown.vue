<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useNamespace } from '@ace-comic/hooks'
import type { AcCountdownProps } from './countdown.types'

defineOptions({
  name: 'AcCountdown',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcCountdownProps>(), {
  initialSeconds: 12,
})
const emit = defineEmits<{ finish: [] }>()
const remaining = ref(props.initialSeconds)
const running = ref(false)
let timer: ReturnType<typeof setInterval> | undefined
const ns = useNamespace('countdown')

const formatted = computed(() => {
  const m = Math.floor(remaining.value / 60)
  const s = String(remaining.value % 60).padStart(2, '0')
  return `${m}:${s}`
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
      emit('finish')
    }
  }, 1000)
}

function addTen() {
  remaining.value += 10
}

function reset() {
  stop()
  remaining.value = props.initialSeconds
}

onBeforeUnmount(stop)
</script>

<template>
  <div :class="[ns.b(), ns.is('done', remaining === 0)]" v-bind="props.pt?.root">
    <span :class="ns.e('time')" aria-live="off" v-bind="props.pt?.time">{{ formatted }}</span>
    <div :class="ns.e('actions')" v-bind="props.pt?.actions">
      <button type="button" :class="ns.e('btn')" @click="toggle">
        {{ running ? '暂停' : '开始' }}
      </button>
      <button type="button" :class="ns.e('btn')" @click="addTen">+10秒</button>
      <button type="button" :class="ns.e('btn')" @click="reset">重置</button>
    </div>
  </div>
</template>

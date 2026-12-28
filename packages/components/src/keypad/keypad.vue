<script setup lang="ts">
import { computed } from 'vue'
import { useNamespace } from '@ace-comic/hooks'
import type { AcKeypadProps } from './keypad.types'

defineOptions({
  name: 'AcKeypad',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcKeypadProps>(), {
  length: 4,
  disabled: false,
  showDots: true,
})
const emit = defineEmits<{ complete: [value: string] }>()
const model = defineModel<string>({ default: '' })
const ns = useNamespace('keypad')

const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const
const dots = computed(() => Array.from({ length: props.length }, (_, i) => i < model.value.length))

function press(digit: string) {
  if (props.disabled || model.value.length >= props.length) return
  const next = model.value + digit
  model.value = next
  if (next.length === props.length) emit('complete', next)
}

function backspace() {
  if (props.disabled || model.value.length === 0) return
  model.value = model.value.slice(0, -1)
}
</script>

<template>
  <div :class="ns.b()" v-bind="props.pt?.root">
    <div v-if="props.showDots" :class="ns.e('dots')" aria-hidden="true" v-bind="props.pt?.dots">
      <span
        v-for="(filled, idx) in dots"
        :key="idx"
        :class="[ns.e('dot'), ns.is('filled', filled)]"
      />
    </div>
    <div :class="ns.e('grid')">
      <button
        v-for="d in digits"
        :key="d"
        type="button"
        :class="ns.e('key')"
        :disabled="props.disabled"
        v-bind="props.pt?.key"
        @click="press(d)"
      >
        {{ d }}
      </button>
      <span :class="ns.e('spacer')" aria-hidden="true" />
      <button
        type="button"
        :class="ns.e('key')"
        :disabled="props.disabled"
        v-bind="props.pt?.key"
        @click="press('0')"
      >
        0
      </button>
      <button
        type="button"
        :class="[ns.e('key'), ns.e('key--ghost')]"
        aria-label="Backspace"
        :disabled="props.disabled"
        @click="backspace"
      >
        <svg viewBox="0 0 20 20" width="20" height="20" fill="none" aria-hidden="true">
          <path
            d="M16 10H4M8.5 5.5L4 10L8.5 14.5"
            stroke="currentColor"
            stroke-width="2.4"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>
    </div>
  </div>
</template>

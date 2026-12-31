<script setup lang="ts">
import { computed } from 'vue'
import { useLocale, useNamespace } from '@ace-comic/hooks'
import type { AcVoicePulseProps } from './voice-pulse.types'

defineOptions({
  name: 'AcVoicePulse',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcVoicePulseProps>(), {
  disabled: false,
})
const active = defineModel<boolean>({ default: false })
const locale = useLocale()
const ns = useNamespace('voice-pulse')
const ariaLabel = computed(() => props.label ?? locale.value.listening)
</script>

<template>
  <div :class="[ns.b(), ns.is('active', active)]" v-bind="props.pt?.root">
    <button
      type="button"
      :class="ns.e('btn')"
      :aria-pressed="active"
      :aria-label="ariaLabel"
      :disabled="props.disabled"
      v-bind="props.pt?.button"
      @click="active = !active"
    >
      <span v-if="active" :class="ns.e('ring')" aria-hidden="true" />
      <span v-if="active" :class="[ns.e('ring'), ns.e('ring--delay')]" aria-hidden="true" />
      <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
        <path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v5a3 3 0 0 0 3 3z" />
        <path
          d="M19 11a1 1 0 1 0-2 0 5 5 0 0 1-10 0 1 1 0 1 0-2 0 7 7 0 0 0 6 6.92V21H9a1 1 0 1 0 0 2h6a1 1 0 1 0 0-2h-2v-3.08A7 7 0 0 0 19 11z"
        />
      </svg>
    </button>
    <span v-if="props.label" :class="ns.e('label')" v-bind="props.pt?.label">{{
      props.label
    }}</span>
  </div>
</template>

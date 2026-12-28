<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue'
import { useLocale, useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import type { AcAlertProps } from './alert.types'

defineOptions({
  name: 'AcAlert',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcAlertProps>(), {
  tone: 'info',
  closable: false,
})
const emit = defineEmits<{ close: [] }>()
const visible = ref(true)
const attrs = useAttrs()
const locale = useLocale()
const ns = useNamespace('alert')

const role = computed(() => (props.tone === 'danger' || props.tone === 'warning' ? 'alert' : 'status'))
const rootAttrs = computed(() =>
  mergePtAttrs({ class: [ns.b(), ns.m(props.tone)], role: role.value }, props.pt?.root, attrs),
)

function dismiss() {
  visible.value = false
  emit('close')
}
</script>

<template>
  <div v-if="visible" v-bind="rootAttrs">
    <div :class="ns.e('body')" v-bind="props.pt?.body">
      <strong v-if="props.title" :class="ns.e('title')" v-bind="props.pt?.title">
        {{ props.title }}
      </strong>
      <slot />
    </div>
    <button
      v-if="props.closable"
      type="button"
      :class="ns.e('close')"
      :aria-label="locale.dialogClose"
      v-bind="props.pt?.close"
      @click="dismiss"
    >
      ×
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import type { AcResultProps } from './result.types'

defineOptions({
  name: 'AcResult',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcResultProps>(), {
  status: 'success',
})
const attrs = useAttrs()
const ns = useNamespace('result')
const rootAttrs = computed(() =>
  mergePtAttrs({ class: [ns.b(), ns.m(props.status)] }, props.pt?.root, attrs),
)
</script>

<template>
  <div v-bind="rootAttrs">
    <div :class="ns.e('badge')" aria-hidden="true" v-bind="props.pt?.badge">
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

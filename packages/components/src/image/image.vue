<script setup lang="ts">
import { ref, watch } from 'vue'
import { useNamespace } from '@ace-comic/hooks'
import type { AcImageProps } from './image.types'

defineOptions({
  name: 'AcImage',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcImageProps>(), {
  fit: 'cover',
  aspectRatio: '16 / 9',
  lazy: true,
  bordered: true,
})
const hasError = ref(false)
watch(
  () => props.src,
  () => {
    hasError.value = false
  },
)
const ns = useNamespace('image')
</script>

<template>
  <div
    :class="[ns.b(), ns.is('bordered', props.bordered)]"
    :style="{ aspectRatio: props.aspectRatio }"
    v-bind="props.pt?.root"
  >
    <img
      v-if="!hasError"
      :src="props.src"
      :alt="props.alt"
      :loading="props.lazy ? 'lazy' : 'eager'"
      :class="ns.e('img')"
      :style="{ objectFit: props.fit }"
      v-bind="props.pt?.img"
      @error="hasError = true"
    />
    <div v-else :class="ns.e('fallback')" v-bind="props.pt?.fallback">
      <slot name="fallback">{{ props.alt }}</slot>
    </div>
  </div>
</template>

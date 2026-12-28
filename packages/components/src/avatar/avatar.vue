<script setup lang="ts">
import { useNamespace } from '@ace-comic/hooks'
import { RekaAvatarFallback, RekaAvatarImage, RekaAvatarRoot } from '../_internal/reka'
import type { AcAvatarProps } from './avatar.types'

defineOptions({
  name: 'AcAvatar',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcAvatarProps>(), {
  size: 'md',
  shape: 'circle',
  fallback: 'AC',
})
const ns = useNamespace('avatar')
</script>

<template>
  <RekaAvatarRoot
    :class="[ns.b(), ns.m(props.size), ns.m(props.shape)]"
    v-bind="props.pt?.root"
  >
    <RekaAvatarImage
      v-if="props.src"
      :src="props.src"
      :alt="props.alt ?? props.fallback"
      :class="ns.e('image')"
      v-bind="props.pt?.image"
    />
    <RekaAvatarFallback :class="ns.e('fallback')" v-bind="props.pt?.fallback">
      {{ props.fallback }}
    </RekaAvatarFallback>
  </RekaAvatarRoot>
</template>

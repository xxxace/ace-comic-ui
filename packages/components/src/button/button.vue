<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useAttrs, useTemplateRef, watchEffect } from 'vue'
import { useAcConfig, useLocale, useNamespace, useReducedMotion } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import type { AcButtonExpose, AcButtonProps } from './button.types'

defineOptions({
  name: 'AcButton',
  inheritAttrs: false,
})

const {
  variant = 'default',
  size = 'md',
  shape = 'pill',
  shadow,
  type = 'button',
  disabled = false,
  loading = false,
  block = false,
  iconOnly = false,
  burst = false,
  pt,
} = defineProps<AcButtonProps>()

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

const attrs = useAttrs()
const cfg = useAcConfig()
const locale = useLocale()
const reduced = useReducedMotion()
const ns = useNamespace('button')
const buttonRef = useTemplateRef<HTMLButtonElement>('buttonRef')

const burstSeq = ref(0)
const isBursting = ref(false)
let burstTimer: ReturnType<typeof setTimeout> | undefined

function triggerBurst() {
  if (!burst || reduced.value) return
  if (burstTimer !== undefined) clearTimeout(burstTimer)
  burstSeq.value += 1
  isBursting.value = true
  burstTimer = setTimeout(() => {
    isBursting.value = false
    burstTimer = undefined
  }, 480)
}

onBeforeUnmount(() => {
  if (burstTimer !== undefined) clearTimeout(burstTimer)
})

const resolvedShadow = computed(() => {
  if (shadow !== undefined) return shadow
  return variant === 'ghost' || variant === 'link' ? 'none' : 'ink'
})

const isInteractiveDisabled = computed(() => disabled || loading)

const isDev = () =>
  typeof import.meta !== 'undefined' &&
  Boolean((import.meta as { env?: { DEV?: boolean } }).env?.DEV)

watchEffect(() => {
  if (isDev() && iconOnly) {
    const hasLabel =
      Boolean(attrs['aria-label']) ||
      Boolean(attrs['aria-labelledby']) ||
      Boolean(pt?.root?.['aria-label']) ||
      Boolean(pt?.root?.['aria-labelledby'])
    if (!hasLabel) {
      console.warn(
        '[AcButton] `iconOnly` buttons must provide an accessible name via `aria-label` or `aria-labelledby`.',
      )
    }
  }
})

function handleClick(event: MouseEvent) {
  if (isInteractiveDisabled.value) {
    event.preventDefault()
    return
  }
  cfg?.soundAdapter?.onPress?.()
  triggerBurst()
  emit('click', event)
}

const rootAttrs = computed(() =>
  mergePtAttrs(
    {
      class: [
        ns.b(),
        ns.m(variant),
        ns.m(size),
        ns.m(shape),
        ns.m(`shadow-${resolvedShadow.value}`),
        ns.is('block', block),
        ns.is('loading', loading),
        ns.is('icon-only', iconOnly),
      ],
      type,
      disabled: isInteractiveDisabled.value || undefined,
      'aria-busy': loading ? 'true' : undefined,
      'data-variant': variant,
      'data-size': size,
      'data-state': loading ? 'loading' : disabled ? 'disabled' : 'idle',
      onClick: handleClick,
    },
    pt?.root,
    attrs,
  ),
)

const contentAttrs = computed(() => mergePtAttrs({ class: ns.e('content') }, pt?.content))
const spinnerAttrs = computed(() =>
  mergePtAttrs(
    {
      class: ns.e('spinner'),
      'aria-hidden': 'true',
      title: locale.value.buttonLoading,
    },
    pt?.spinner,
  ),
)

defineExpose<AcButtonExpose>({
  focus: () => buttonRef.value?.focus(),
  blur: () => buttonRef.value?.blur(),
})
</script>

<template>
  <button ref="buttonRef" v-bind="rootAttrs">
    <span v-if="isBursting" :key="burstSeq" :class="ns.e('burst')" aria-hidden="true">
      <svg
        :class="ns.e('burst-svg')"
        viewBox="0 0 240 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <!-- Tapered hollow-center comic spikes matching the burst aesthetic (never covers button label) -->
        <g fill="var(--ac-color-ink)">
          <polygon points="24,56 2,60 24,64" />
          <polygon points="34,26 12,10 29,33" />
          <polygon points="34,94 12,110 29,87" />
          <polygon points="216,56 238,60 216,64" />
          <polygon points="206,26 228,10 211,33" />
          <polygon points="206,94 228,110 211,87" />
          <polygon points="84,18 76,2 92,18" />
          <polygon points="116,16 120,0 124,16" />
          <polygon points="148,18 164,2 156,18" />
          <polygon points="84,102 76,118 92,102" />
          <polygon points="116,104 120,120 124,104" />
          <polygon points="148,102 164,118 156,102" />
        </g>
        <g fill="var(--ac-color-impact)">
          <polygon points="56,22 42,4 64,19" />
          <polygon points="184,22 198,4 176,19" />
          <polygon points="56,98 42,116 64,101" />
          <polygon points="184,98 198,116 176,101" />
        </g>
        <g fill="var(--ac-color-secondary)">
          <polygon points="28,42 10,36 26,48" />
          <polygon points="212,42 230,36 214,48" />
          <polygon points="28,78 10,84 26,72" />
          <polygon points="212,78 230,84 214,72" />
        </g>
      </svg>
    </span>
    <span v-if="loading" v-bind="spinnerAttrs" />
    <span v-else-if="$slots.leading" :class="ns.e('leading')" v-bind="pt?.leading">
      <slot name="leading" />
    </span>
    <span v-bind="contentAttrs">
      <slot />
    </span>
    <span v-if="$slots.trailing" :class="ns.e('trailing')" v-bind="pt?.trailing">
      <slot name="trailing" />
    </span>
  </button>
</template>

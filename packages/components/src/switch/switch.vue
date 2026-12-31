<script setup lang="ts">
import { computed, ref, useAttrs, useId } from 'vue'
import { useAcConfig, useFormField, useLocale, useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import { useMicroFx } from '../_internal/comic-fx/useMicroFx'
import { RekaSwitchRoot, RekaSwitchThumb } from '../_internal/reka'
import { AcOnomatopoeia } from '../onomatopoeia'
import type { AcSwitchProps } from './switch.types'

defineOptions({
  name: 'AcSwitch',
  inheritAttrs: false,
})

const {
  id,
  name,
  disabled = undefined,
  required = undefined,
  size = 'md',
  label,
  checkedLabel,
  uncheckedLabel,
  sfx = false,
  pt,
} = defineProps<AcSwitchProps>()

const model = defineModel<boolean>({ default: false })
const attrs = useAttrs()
const field = useFormField()
const cfg = useAcConfig()
const locale = useLocale()
const ns = useNamespace('switch')
const autoId = useId()

const controlId = computed(() => id ?? field?.id ?? autoId)
const isDisabled = computed(() => Boolean(disabled ?? field?.disabled))
const isRequired = computed(() => Boolean(required ?? field?.required))

const microFx = useMicroFx({ durationMs: 420, disabled: () => isDisabled.value })
const snapSide = ref<'start' | 'end'>('end')
const sfxText = computed(() => {
  if (typeof sfx === 'string' && sfx !== '' && sfx !== 'auto') return sfx
  if (sfx === true || sfx === 'auto') return locale.value.sfx.click
  return ''
})

function onUpdate(next: boolean) {
  model.value = next
  snapSide.value = next ? 'end' : 'start'
  microFx.trigger()
  cfg?.soundAdapter?.onPress?.()
}

const rootAttrs = computed(() => mergePtAttrs({ class: [ns.b(), ns.m(size)] }, pt?.root))

const controlAttrs = computed(() =>
  mergePtAttrs(
    {
      class: ns.e('control'),
      id: controlId.value,
      name: name ?? field?.name,
      disabled: isDisabled.value || undefined,
      required: isRequired.value || undefined,
      'aria-describedby': field?.describedBy,
      'aria-invalid': field?.invalid ? 'true' : undefined,
    },
    pt?.control,
    attrs,
  ),
)
</script>

<template>
  <span v-bind="rootAttrs">
    <label
      v-if="label || $slots.default"
      :for="controlId"
      :class="ns.e('label')"
      v-bind="pt?.label"
    >
      <slot>{{ label }}</slot>
    </label>
    <span :class="ns.e('stage')">
      <span
        v-if="microFx.active.value"
        :key="`fx-${microFx.seq.value}`"
        :class="[ns.e('fx'), ns.is(snapSide), 'ac-fx-stage']"
        aria-hidden="true"
      >
        <svg :class="ns.e('ticks')" viewBox="0 0 32 40" width="32" height="40" fill="none">
          <polygon points="8,11 22,3 11,14" fill="var(--ac-color-ink)" />
          <polygon points="10,18 28,14 11,21" fill="var(--ac-color-ink)" />
          <polygon points="10,23 28,26 11,26" fill="var(--ac-color-ink)" />
          <polygon points="8,29 22,37 11,27" fill="var(--ac-color-ink)" />
        </svg>
      </span>
      <span
        v-if="microFx.active.value && sfxText"
        :key="`sfx-ghost-${microFx.seq.value}`"
        :class="[ns.e('sfx-ghost'), ns.is(snapSide), 'ac-fx-stage']"
        aria-hidden="true"
      >
        <AcOnomatopoeia
          :text="sfxText"
          size="sm"
          tone="ink"
          :slash="false"
          :droplets="false"
          fade-mode="none"
          decorative
        />
      </span>
      <span
        v-if="microFx.active.value && sfxText"
        :key="`sfx-${microFx.seq.value}`"
        :class="[ns.e('sfx'), ns.is(snapSide), 'ac-fx-stage']"
        aria-hidden="true"
      >
        <AcOnomatopoeia
          :text="sfxText"
          size="sm"
          :tone="model ? 'primary' : 'ink'"
          :slash="false"
          :droplets="false"
          fade-mode="none"
          decorative
        />
      </span>
      <RekaSwitchRoot :model-value="model" v-bind="controlAttrs" @update:model-value="onUpdate">
        <RekaSwitchThumb :class="ns.e('thumb')" v-bind="pt?.thumb" />
        <span v-if="model && checkedLabel" :class="ns.e('state')" aria-hidden="true">
          {{ checkedLabel }}
        </span>
        <span
          v-else-if="!model && uncheckedLabel"
          :class="ns.e('state')"
          style="margin-inline-start: auto"
          aria-hidden="true"
        >
          {{ uncheckedLabel }}
        </span>
      </RekaSwitchRoot>
    </span>
  </span>
</template>

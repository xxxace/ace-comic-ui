<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useFormField, useLocale, useNamespace, useZIndex } from '@ace-comic/hooks'
import { useAcPortalAttrs, useAcTeleportTo } from '../_internal/portal'
import { mergePtAttrs } from '../_internal/pt'
import {
  RekaSelectContent,
  RekaSelectIcon,
  RekaSelectItem,
  RekaSelectItemIndicator,
  RekaSelectItemText,
  RekaSelectPortal,
  RekaSelectRoot,
  RekaSelectTrigger,
  RekaSelectValue,
  RekaSelectViewport,
} from '../_internal/reka'
import type { AcSelectProps } from './select.types'

defineOptions({
  name: 'AcSelect',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcSelectProps>(), {
  disabled: undefined,
  required: undefined,
})

const model = defineModel<string>({ default: '' })
const attrs = useAttrs()
const field = useFormField()
const locale = useLocale()
const ns = useNamespace('select')
const portalAttrs = useAcPortalAttrs()
const target = useAcTeleportTo(() => props.teleportTo)
const zIndex = useZIndex('dropdown')

const selectedLabel = computed(() => props.options.find((opt) => opt.value === model.value)?.label)

const triggerAttrs = computed(() =>
  mergePtAttrs(
    {
      class: ns.e('trigger'),
      id: field?.id,
      'aria-invalid': field?.invalid ? 'true' : undefined,
      'aria-describedby': field?.describedBy,
    },
    props.pt?.trigger,
    attrs,
  ),
)
</script>

<template>
  <RekaSelectRoot
    :model-value="model || undefined"
    :name="props.name ?? field?.name"
    :disabled="Boolean(props.disabled ?? field?.disabled)"
    :required="Boolean(props.required ?? field?.required)"
    @update:model-value="(next) => (model = String(next ?? ''))"
  >
    <RekaSelectTrigger v-bind="triggerAttrs">
      <RekaSelectValue :placeholder="props.placeholder ?? locale.selectPlaceholder">
        {{ selectedLabel || props.placeholder || locale.selectPlaceholder }}
      </RekaSelectValue>
      <RekaSelectIcon :class="ns.e('icon')" aria-hidden="true">
        <svg viewBox="0 0 16 16" width="14" height="14" fill="none">
          <path
            d="M3.5 6L8 10.5L12.5 6"
            stroke="currentColor"
            stroke-width="2.4"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </RekaSelectIcon>
    </RekaSelectTrigger>
    <RekaSelectPortal :to="target">
      <RekaSelectContent
        :class="ns.e('content')"
        position="popper"
        :side-offset="6"
        :style="{ zIndex }"
        v-bind="props.pt?.content"
        :data-theme="portalAttrs['data-theme']"
        :data-ac-preset="portalAttrs['data-ac-preset']"
        :data-ac-motion="portalAttrs['data-ac-motion']"
        :dir="portalAttrs.dir"
      >
        <RekaSelectViewport :class="ns.e('viewport')">
          <RekaSelectItem
            v-for="opt in props.options"
            :key="opt.value"
            :value="opt.value"
            :disabled="opt.disabled"
            :class="ns.e('item')"
            v-bind="props.pt?.item"
          >
            <RekaSelectItemText>{{ opt.label }}</RekaSelectItemText>
            <RekaSelectItemIndicator :class="ns.e('indicator')" aria-hidden="true">
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none">
                <path
                  d="M3 8.5L6.5 12L13 4.5"
                  stroke="currentColor"
                  stroke-width="2.6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </RekaSelectItemIndicator>
          </RekaSelectItem>
        </RekaSelectViewport>
      </RekaSelectContent>
    </RekaSelectPortal>
  </RekaSelectRoot>
</template>

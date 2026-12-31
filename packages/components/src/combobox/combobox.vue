<script setup lang="ts">
import { useLocale, useNamespace, useZIndex } from '@ace-comic/hooks'
import { useAcPortalAttrs, useAcTeleportTo } from '../_internal/portal'
import {
  RekaComboboxAnchor,
  RekaComboboxContent,
  RekaComboboxEmpty,
  RekaComboboxInput,
  RekaComboboxItem,
  RekaComboboxItemIndicator,
  RekaComboboxPortal,
  RekaComboboxRoot,
  RekaComboboxTrigger,
  RekaComboboxViewport,
} from '../_internal/reka'
import type { AcComboboxProps } from './combobox.types'

defineOptions({
  name: 'AcCombobox',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcComboboxProps>(), {
  disabled: false,
})

const model = defineModel<string>({ default: '' })
const locale = useLocale()
const ns = useNamespace('combobox')
const portalAttrs = useAcPortalAttrs()
const target = useAcTeleportTo(() => props.teleportTo)
const zIndex = useZIndex('dropdown')
</script>

<template>
  <div :class="ns.b()" v-bind="props.pt?.root">
    <RekaComboboxRoot
      :model-value="model || undefined"
      :disabled="props.disabled"
      @update:model-value="(next) => (model = String(next ?? ''))"
    >
      <RekaComboboxAnchor :class="ns.e('anchor')">
        <RekaComboboxInput
          :class="ns.e('input')"
          :placeholder="props.placeholder ?? locale.searchPlaceholder"
          v-bind="props.pt?.input"
        />
        <RekaComboboxTrigger :class="ns.e('trigger')" aria-label="Toggle options">
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true">
            <path
              d="M3.5 6L8 10.5L12.5 6"
              stroke="currentColor"
              stroke-width="2.4"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </RekaComboboxTrigger>
      </RekaComboboxAnchor>
      <RekaComboboxPortal :to="target">
        <RekaComboboxContent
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
          <RekaComboboxViewport :class="ns.e('viewport')">
            <RekaComboboxEmpty :class="ns.e('empty')">
              {{
                props.emptyText ?? locale.noResults
              }}
            </RekaComboboxEmpty>
            <RekaComboboxItem
              v-for="opt in props.options"
              :key="opt.value"
              :value="opt.value"
              :disabled="opt.disabled"
              :class="ns.e('item')"
              v-bind="props.pt?.item"
            >
              <span>{{ opt.label }}</span>
              <RekaComboboxItemIndicator :class="ns.e('indicator')" aria-hidden="true">
                <svg viewBox="0 0 16 16" width="14" height="14" fill="none">
                  <path
                    d="M3 8.5L6.5 12L13 4.5"
                    stroke="currentColor"
                    stroke-width="2.6"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </RekaComboboxItemIndicator>
            </RekaComboboxItem>
          </RekaComboboxViewport>
        </RekaComboboxContent>
      </RekaComboboxPortal>
    </RekaComboboxRoot>
  </div>
</template>

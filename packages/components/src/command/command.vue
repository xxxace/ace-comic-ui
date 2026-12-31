<script setup lang="ts">
import { computed, ref } from 'vue'
import { useLocale, useNamespace, useZIndex } from '@ace-comic/hooks'
import { useAcPortalAttrs, useAcTeleportTo } from '../_internal/portal'
import {
  RekaDialogContent,
  RekaDialogOverlay,
  RekaDialogPortal,
  RekaDialogRoot,
  RekaDialogTitle,
} from '../_internal/reka'
import type { AcCommandItem, AcCommandProps } from './command.types'

defineOptions({
  name: 'AcCommand',
  inheritAttrs: false,
})

const props = defineProps<AcCommandProps>()
const emit = defineEmits<{ select: [item: AcCommandItem] }>()
const open = defineModel<boolean>('open', { default: false })
const query = ref('')
const locale = useLocale()
const ns = useNamespace('command')
const portalAttrs = useAcPortalAttrs()
const target = useAcTeleportTo(() => props.teleportTo)
const overlayZ = useZIndex('overlay')
const modalZ = useZIndex('modal')

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return props.items
  return props.items.filter((item) => item.label.toLowerCase().includes(q))
})

function pick(item: AcCommandItem) {
  emit('select', item)
  open.value = false
  query.value = ''
}
</script>

<template>
  <RekaDialogRoot v-model:open="open">
    <RekaDialogPortal :to="target">
      <RekaDialogOverlay
        :class="ns.e('overlay')"
        :style="{ zIndex: overlayZ }"
        :data-theme="portalAttrs['data-theme']"
        :data-ac-preset="portalAttrs['data-ac-preset']"
        :data-ac-motion="portalAttrs['data-ac-motion']"
        :dir="portalAttrs.dir"
      />
      <RekaDialogContent
        :class="ns.e('content')"
        :style="{ zIndex: modalZ }"
        :aria-describedby="undefined"
        v-bind="props.pt?.content"
        :data-theme="portalAttrs['data-theme']"
        :data-ac-preset="portalAttrs['data-ac-preset']"
        :data-ac-motion="portalAttrs['data-ac-motion']"
        :dir="portalAttrs.dir"
      >
        <RekaDialogTitle :class="ns.e('title')">
          {{
            props.title ?? locale.commandTitle
          }}
        </RekaDialogTitle>
        <input
          v-model="query"
          type="search"
          :class="ns.e('input')"
          :placeholder="props.placeholder ?? locale.searchPlaceholder"
          v-bind="props.pt?.input"
        />
        <ul v-if="filtered.length" :class="ns.e('list')" v-bind="props.pt?.list">
          <li v-for="item in filtered" :key="item.id">
            <button type="button" :class="ns.e('item')" v-bind="props.pt?.item" @click="pick(item)">
              <span>{{ item.label }}</span>
              <span v-if="item.hint" :class="ns.e('hint')">{{ item.hint }}</span>
            </button>
          </li>
        </ul>
        <p v-else :class="ns.e('empty')">{{ props.emptyText ?? locale.noResults }}</p>
      </RekaDialogContent>
    </RekaDialogPortal>
  </RekaDialogRoot>
</template>

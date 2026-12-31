<script setup lang="ts">
import { computed, ref, useAttrs, useTemplateRef } from 'vue'
import { useLocale, useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import { useMicroFx } from '../_internal/comic-fx/useMicroFx'
import AcFxCloudPuff from '../_internal/comic-fx/CloudPuff.vue'
import AcFxCelDebris from '../_internal/comic-fx/CelDebris.vue'
import { AcOnomatopoeia } from '../onomatopoeia'
import type { AcUploadProps } from './upload.types'

defineOptions({
  name: 'AcUpload',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcUploadProps>(), {
  multiple: false,
  disabled: false,
  screentone: true,
  sfx: false,
})

const emit = defineEmits<{ change: [files: File[]] }>()
const attrs = useAttrs()
const locale = useLocale()
const ns = useNamespace('upload')
const inputRef = useTemplateRef<HTMLInputElement>('inputRef')
const isDragging = ref(false)
const dropFx = useMicroFx({ durationMs: 650, disabled: () => props.disabled })
const sfxText = computed(() => {
  if (props.sfx === false || props.sfx === '') return ''
  if (props.sfx === true || props.sfx === 'auto') return locale.value.sfx.drop
  return props.sfx
})

function emitFiles(list: FileList | null) {
  if (!list || props.disabled) return
  dropFx.trigger()
  emit('change', Array.from(list))
}

function openPicker() {
  if (!props.disabled) inputRef.value?.click()
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    openPicker()
  }
}

const rootAttrs = computed(() =>
  mergePtAttrs(
    {
      class: [
        ns.b(),
        ns.is('dragging', isDragging.value),
        ns.is('disabled', props.disabled),
        props.screentone ? 'has-screentone' : undefined,
      ],
      role: 'button',
      tabindex: props.disabled ? -1 : 0,
      'aria-disabled': props.disabled ? 'true' : undefined,
      onClick: openPicker,
      onKeydown,
      onDragover: (e: DragEvent) => {
        e.preventDefault()
        if (!props.disabled) isDragging.value = true
      },
      onDragleave: () => {
        isDragging.value = false
      },
      onDrop: (e: DragEvent) => {
        e.preventDefault()
        isDragging.value = false
        emitFiles(e.dataTransfer?.files ?? null)
      },
    },
    props.pt?.root,
    attrs,
  ),
)
</script>

<template>
  <div v-bind="rootAttrs">
    <span
      v-if="dropFx.active.value"
      :key="dropFx.seq.value"
      :class="[ns.e('fx'), 'ac-fx-stage']"
      aria-hidden="true"
    >
      <AcFxCloudPuff :class="ns.e('puff-left')" side="left" size="sm" />
      <AcFxCloudPuff :class="ns.e('puff-right')" side="right" size="sm" />
      <AcFxCelDebris :count="6" plane="back" :seed="23" :spread="0.7" />
      <span v-if="sfxText" :class="ns.e('sfx')">
        <AcOnomatopoeia
          :text="sfxText"
          tone="primary"
          size="md"
          :slash="false"
          :droplets="true"
          fade-mode="two-stage"
          fade-curve="short"
          :fade-duration-ms="650"
          decorative
        />
      </span>
    </span>
    <input
      ref="inputRef"
      type="file"
      :class="ns.e('input')"
      :accept="props.accept"
      :multiple="props.multiple"
      :disabled="props.disabled"
      v-bind="props.pt?.input"
      @change="emitFiles(($event.target as HTMLInputElement).files)"
    />
    <div :class="ns.e('content')" v-bind="props.pt?.content">
      <slot>{{ locale.uploadHint }}</slot>
    </div>
  </div>
</template>

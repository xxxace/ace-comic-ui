<script setup lang="ts">
import { computed, ref, useAttrs, useTemplateRef } from 'vue'
import { useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import type { AcUploadProps } from './upload.types'

defineOptions({
  name: 'AcUpload',
  inheritAttrs: false,
})

const props = withDefaults(defineProps<AcUploadProps>(), {
  multiple: false,
  disabled: false,
  screentone: true,
})

const emit = defineEmits<{ change: [files: File[]] }>()
const attrs = useAttrs()
const ns = useNamespace('upload')
const inputRef = useTemplateRef<HTMLInputElement>('inputRef')
const isDragging = ref(false)

function emitFiles(list: FileList | null) {
  if (!list || props.disabled) return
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
      <slot>点击或拖拽文件到此处上传</slot>
    </div>
  </div>
</template>

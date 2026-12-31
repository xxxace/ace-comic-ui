<script setup lang="ts">
export type DocsMood = 'calm' | 'balanced' | 'comic'

const mood = defineModel<DocsMood>({ required: true })

const options: readonly { value: DocsMood; label: string; title: string }[] = [
  { value: 'calm', label: '静谧', title: '静谧阅读（关闭页面点击特效）' },
  { value: 'balanced', label: '标准', title: '清爽标准（仅高光按钮响应）' },
  { value: 'comic', label: '沉浸', title: '沉浸漫画（全页点击墨线与爆裂反馈）' },
]
</script>

<template>
  <div class="ac-mood-switch" role="group" aria-label="页面漫画氛围模式" data-ac-fx="off">
    <button
      v-for="opt in options"
      :key="opt.value"
      type="button"
      :class="['ac-mood-switch__btn', mood === opt.value ? 'is-active' : undefined]"
      :aria-pressed="mood === opt.value"
      :title="opt.title"
      @click="mood = opt.value"
    >
      {{ opt.label }}
    </button>
  </div>
</template>

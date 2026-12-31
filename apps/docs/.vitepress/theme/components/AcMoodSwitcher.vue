<script setup lang="ts">
import { useData } from 'vitepress'
import { computed } from 'vue'

export type DocsMood = 'calm' | 'balanced' | 'comic'

const mood = defineModel<DocsMood>({ required: true })

const { lang } = useData()

const COPY = {
  zh: {
    groupLabel: '页面漫画氛围模式',
    options: [
      { value: 'calm', label: '静谧', title: '静谧阅读（关闭页面点击特效）' },
      { value: 'balanced', label: '标准', title: '清爽标准（仅高光按钮响应）' },
      { value: 'comic', label: '沉浸', title: '沉浸漫画（全页点击墨线与爆裂反馈）' },
    ],
  },
  en: {
    groupLabel: 'Page comic mood mode',
    options: [
      { value: 'calm', label: 'Calm', title: 'Calm reading (disables page click effects)' },
      {
        value: 'balanced',
        label: 'Standard',
        title: 'Clean standard (only highlight buttons respond)',
      },
      {
        value: 'comic',
        label: 'Comic',
        title: 'Immersive comic (ink splashes and bursts across the page)',
      },
    ],
  },
} as const satisfies Record<
  'zh' | 'en',
  { groupLabel: string; options: readonly { value: DocsMood; label: string; title: string }[] }
>

const copy = computed(() => (lang.value.startsWith('en') ? COPY.en : COPY.zh))
</script>

<template>
  <div class="ac-mood-switch" role="group" :aria-label="copy.groupLabel" data-ac-fx="off">
    <button
      v-for="opt in copy.options"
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

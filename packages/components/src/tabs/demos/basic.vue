<script setup lang="ts">
import { ref } from 'vue'
import { AcTabs } from '../index'

const active = ref('chapters')
const items = [
  { label: '章节目录', value: 'chapters' },
  { label: '角色设定', value: 'chars' },
]
</script>

<template>
  <AcTabs v-model="active" :items="items">
    <template #chapters>第 1 话 · 冷白电青启程</template>
    <template #chars>主角设定卡</template>
  </AcTabs>
</template>

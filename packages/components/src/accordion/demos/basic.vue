<script setup lang="ts">
import { AcAccordion } from '../index'

const items = [
  { value: '1', title: '为什么不用黄色纸底？', content: '默认采用冷白中性画布与电光蓝/电青撞色，视觉更清爽耐看。' },
  { value: '2', title: '支持暗黑模式吗？', content: '支持，所有组件均自动响应 data-theme="dark" 与 Teleport 透传。' },
]
</script>

<template>
  <AcAccordion :items="items" />
</template>

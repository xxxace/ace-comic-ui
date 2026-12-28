<script setup lang="ts">
import { ref } from 'vue'
import { AcCombobox } from '../index'

const tag = ref('')
const options = [
  { label: '热血', value: 'shonen' },
  { label: '科幻', value: 'scifi' },
  { label: '日常', value: 'slice' },
  { label: '悬疑', value: 'mystery' },
]
</script>

<template>
  <AcCombobox v-model="tag" :options="options" />
</template>

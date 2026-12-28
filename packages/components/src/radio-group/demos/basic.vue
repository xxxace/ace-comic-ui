<script setup lang="ts">
import { ref } from 'vue'
import { AcRadioGroup } from '../index'

const choice = ref('manga')
const options = [
  { label: '日漫模式', value: 'manga' },
  { label: '条漫模式', value: 'webtoon' },
  { label: '双页跨页', value: 'spread' },
]
</script>

<template>
  <AcRadioGroup v-model="choice" :options="options" />
</template>

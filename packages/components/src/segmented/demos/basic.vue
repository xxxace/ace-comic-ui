<script setup lang="ts">
import { ref } from 'vue'
import { AcSegmented } from '../index'

const period = ref('week')
const options = [
  { label: '日', value: 'day' },
  { label: '周', value: 'week' },
  { label: '月', value: 'month' },
]
</script>

<template>
  <AcSegmented v-model="period" :options="options" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { AcSelect } from '../index'

const sort = ref('fresh')
const options = [
  { label: '最新鲜', value: 'fresh' },
  { label: '最高人气', value: 'popular' },
  { label: '按价格', value: 'price' },
  { label: '按名称', value: 'name' },
]
</script>

<template>
  <AcSelect v-model="sort" :options="options" />
</template>

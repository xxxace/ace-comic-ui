<script setup lang="ts">
import { AcTable } from '../index'

const columns = [
  { key: 'ep', label: '话数' },
  { key: 'title', label: '标题' },
  { key: 'pages', label: '页数', align: 'end' as const },
]
const rows = [
  { ep: '第 1 话', title: '冷白启程', pages: 24 },
  { ep: '第 2 话', title: '爆裂回响', pages: 32 },
]
</script>

<template>
  <AcTable :columns="columns" :rows="rows" caption="连载目录" />
</template>

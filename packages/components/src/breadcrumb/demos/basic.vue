<script setup lang="ts">
import { AcBreadcrumb } from '../index'

const items = [
  { label: '首页', href: '#' },
  { label: '漫画连载', href: '#series' },
  { label: '第 12 话' },
]
</script>

<template>
  <AcBreadcrumb :items="items" />
</template>

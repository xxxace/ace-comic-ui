<script setup lang="ts">
import { AcList } from '../index'

const items = [
  { id: '1', title: '印刷工坊', description: '海报已加急打样完成' },
  { id: '2', title: '设计总监', description: '这个漫画效果直接过稿！' },
]
</script>

<template>
  <AcList :items="items" />
</template>

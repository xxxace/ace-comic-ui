<script setup lang="ts">
import { AcSteps } from '../index'

const items = [
  { title: '草稿分镜' },
  { title: '勾线网点' },
  { title: '发布成稿' },
]
</script>

<template>
  <AcSteps :items="items" :current="1" />
</template>

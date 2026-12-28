<script setup lang="ts">
import { ref } from 'vue'
import { AcButton } from '../../button'
import { AcLightbox } from '../index'

const open = ref(false)
</script>

<template>
  <div>
    <AcButton @click="open = true">放大分镜</AcButton>
    <AcLightbox v-model:open="open" src="" alt="分镜大图" caption="第 12 话 · 高燃跨页" />
  </div>
</template>

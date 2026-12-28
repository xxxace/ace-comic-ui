<script setup lang="ts">
import { ref } from 'vue'
import { AcSlider } from '../index'

const speed = ref([40])
const range = ref([19, 98])
</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 20px; max-width: 320px">
    <AcSlider v-model="speed" aria-label="涡轮速度" />
    <AcSlider v-model="range" :min="0" :max="120" aria-label="价格区间" />
  </div>
</template>

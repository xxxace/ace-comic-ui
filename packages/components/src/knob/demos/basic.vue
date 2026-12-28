<script setup lang="ts">
import { ref } from 'vue'
import { AcKnob } from '../index'

const volume = ref(40)
</script>

<template>
  <AcKnob v-model="volume" label="轰鸣音量" />
</template>

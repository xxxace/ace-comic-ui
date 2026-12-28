<script setup lang="ts">
import { ref } from 'vue'
import { AcVoicePulse } from '../index'

const recording = ref(false)
</script>

<template>
  <AcVoicePulse v-model="recording" label="声纹实时拟音" />
</template>

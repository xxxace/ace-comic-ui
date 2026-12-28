<script setup lang="ts">
import { ref } from 'vue'
import { AcSlideConfirm } from '../index'

const approved = ref(false)
</script>

<template>
  <AcSlideConfirm v-model="approved" label="滑动触发必杀批准" confirmed-label="已强力批准 ✓" />
</template>

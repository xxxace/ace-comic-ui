<script setup lang="ts">
import { ref } from 'vue'
import { AcPinInput } from '../index'

const code = ref<string[]>([])
</script>

<template>
  <AcPinInput v-model="code" :length="4" mask />
</template>

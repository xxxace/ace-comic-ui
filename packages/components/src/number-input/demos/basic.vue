<script setup lang="ts">
import { ref } from 'vue'
import { AcNumberInput } from '../index'

const count = ref(3)
</script>

<template>
  <AcNumberInput v-model="count" :min="0" :max="20" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { AcRating } from '../index'

const score = ref(4)
</script>

<template>
  <AcRating v-model="score" />
</template>

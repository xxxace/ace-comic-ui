<script setup lang="ts">
import { ref } from 'vue'
import { AcTextarea } from '../index'

const text = ref('')
</script>

<template>
  <AcTextarea v-model="text" placeholder="写下分镜台词..." :maxlength="200" show-count />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { AcKeypad } from '../index'

const pin = ref('')
</script>

<template>
  <AcKeypad v-model="pin" :length="4" />
</template>

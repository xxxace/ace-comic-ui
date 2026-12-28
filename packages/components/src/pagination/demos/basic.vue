<script setup lang="ts">
import { ref } from 'vue'
import { AcPagination } from '../index'

const page = ref(1)
</script>

<template>
  <AcPagination v-model:page="page" :total="100" :items-per-page="10" />
</template>

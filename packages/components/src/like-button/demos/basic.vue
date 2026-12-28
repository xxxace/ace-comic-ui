<script setup lang="ts">
import { ref } from 'vue'
import { AcLikeButton } from '../index'

const liked = ref(false)
</script>

<template>
  <AcLikeButton v-model="liked" :count="128" />
</template>

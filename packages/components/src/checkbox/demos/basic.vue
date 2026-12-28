<script setup lang="ts">
import { ref } from 'vue'
import { AcCheckbox } from '../index'

const checked = ref(false)
</script>

<template>
  <AcCheckbox v-model="checked" label="记住登录状态" />
</template>

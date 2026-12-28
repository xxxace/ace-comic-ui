<script setup lang="ts">
import { ref } from 'vue'
import { AcInput } from '../../input'
import { AcField } from '../index'

const email = ref('')
</script>

<template>
  <AcField label="邮箱地址" error="请输入合法邮箱" required style="max-width: 340px">
    <AcInput v-model="email" placeholder="you@example.com" />
  </AcField>
</template>

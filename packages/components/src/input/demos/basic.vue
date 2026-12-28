<script setup lang="ts">
import { ref } from 'vue'
import { AcInput } from '../index'

const value = ref('')
</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 12px; max-width: 340px">
    <AcInput v-model="value" placeholder="输入指令，按回车发射..." clearable />
    <AcInput model-value="校验错误示例" invalid />
  </div>
</template>

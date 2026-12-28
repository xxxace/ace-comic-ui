<script setup lang="ts">
import { ref } from 'vue'
import { AcButton } from '../../button'
import { AcAlertDialog } from '../index'

const open = ref(false)
</script>

<template>
  <div>
    <AcButton variant="danger" @click="open = true">删除相册</AcButton>
    <AcAlertDialog
      v-model:open="open"
      title="确认删除夏日相册？"
      description="删除后将无法恢复 248 个文件。"
      confirm-label="确认删除"
    />
  </div>
</template>

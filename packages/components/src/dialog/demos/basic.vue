<script setup lang="ts">
import { ref } from 'vue'
import { AcButton } from '../../button'
import { AcDialog } from '../index'

const open = ref(false)
</script>

<template>
  <div>
    <AcButton variant="primary" @click="open = true">打开任务弹窗</AcButton>
    <AcDialog
      v-model:open="open"
      title="任务完成！"
      description="获得隐藏漫画分镜 ×1"
      variant="impact"
    >
      <p style="margin: 0">恭喜解锁冷白电青特别篇彩蛋。</p>
      <template #footer>
        <AcButton variant="ghost" @click="open = false">稍后再看</AcButton>
        <AcButton variant="primary" @click="open = false">立即阅读</AcButton>
      </template>
    </AcDialog>
  </div>
</template>

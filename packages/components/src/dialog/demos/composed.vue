<script setup lang="ts">
import { ref } from 'vue'
import { AcButton } from '../../button'
import { AcSpeechBubble } from '../../speech-bubble'
import {
  AcDialogClose,
  AcDialogContent,
  AcDialogDescription,
  AcDialogRoot,
  AcDialogTitle,
  AcDialogTrigger,
} from '../index'

const open = ref(false)
</script>

<template>
  <AcDialogRoot v-model:open="open">
    <AcDialogTrigger as-child>
      <AcButton variant="secondary" shadow="accent">打开组合弹窗</AcButton>
    </AcDialogTrigger>
    <AcDialogContent variant="impact" show-close>
      <AcDialogTitle>自定义分镜弹窗</AcDialogTitle>
      <AcDialogDescription>使用扁平原子子组件自由组合排版。</AcDialogDescription>
      <AcSpeechBubble tail="bottom-start" tone="default">
        Teleport 会自动继承局部 AcConfigProvider 主题！
      </AcSpeechBubble>
      <div style="display: flex; justify-content: flex-end; margin-top: 8px">
        <AcDialogClose as-child>
          <AcButton variant="primary">收起</AcButton>
        </AcDialogClose>
      </div>
    </AcDialogContent>
  </AcDialogRoot>
</template>

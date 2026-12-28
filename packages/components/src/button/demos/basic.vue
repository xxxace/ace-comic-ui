<script setup lang="ts">
import { AcButton } from '../index'
</script>

<template>
  <div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center">
    <AcButton>默认按钮</AcButton>
    <AcButton variant="primary">必杀确认</AcButton>
    <AcButton variant="secondary" shadow="accent">电青高亮</AcButton>
    <AcButton variant="impact" shadow="accent">爆裂删除</AcButton>
    <AcButton variant="ghost">幽灵按钮</AcButton>
    <AcButton variant="link">链接按钮</AcButton>
    <AcButton variant="primary" loading>蓄能中</AcButton>
  </div>
</template>

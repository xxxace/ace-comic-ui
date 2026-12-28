<script setup lang="ts">
import { AcButton } from '../../button'
import { AcTag } from '../../tag'
import { AcCard } from '../index'
</script>

<template>
  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px">
    <AcCard title="夏日相册" subtitle="248 FILES">
      <template #extra>
        <AcButton size="sm" variant="impact">删除</AcButton>
      </template>
      清爽纯白卡片面，无多余背景噪点。
    </AcCard>
    <AcCard title="收件箱 · 2" variant="impact" screentone="corner">
      <template #extra>
        <AcTag size="sm" tone="primary">新</AcTag>
      </template>
      右下角内嵌紧凑网点阴影（显式开启）。
      <template #footer>
        <AcButton size="sm" variant="ghost">撤销</AcButton>
        <AcButton size="sm" variant="primary">归档</AcButton>
      </template>
    </AcCard>
  </div>
</template>

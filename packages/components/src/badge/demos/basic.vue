<script setup lang="ts">
import { AcButton } from '../../button'
import { AcBadge } from '../index'
</script>

<template>
  <div style="display: flex; gap: 24px; align-items: center; flex-wrap: wrap">
    <AcBadge :value="3">
      <AcButton>通知</AcButton>
    </AcBadge>
    <AcBadge :value="128" :max="99" tone="impact">
      <AcButton>消息</AcButton>
    </AcBadge>
    <AcBadge dot tone="primary">
      <AcButton>动态</AcButton>
    </AcBadge>
  </div>
</template>

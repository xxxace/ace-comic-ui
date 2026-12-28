<script setup lang="ts">
import { AcButton } from '../../button'
import { AcPopover } from '../index'
</script>

<template>
  <AcPopover>
    <template #trigger>
      <AcButton>打开气泡浮层</AcButton>
    </template>
    <p style="margin: 0">可承载表单、筛选或快捷操作的气泡面板。</p>
  </AcPopover>
</template>

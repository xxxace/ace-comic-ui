<script setup lang="ts">
import { AcButton } from '../../button'
import { AcEmpty } from '../index'
</script>

<template>
  <AcEmpty title="分镜箱空空如也" description="点击下方按钮创建第一格。">
    <template #action>
      <AcButton variant="primary" size="sm">新建分镜</AcButton>
    </template>
  </AcEmpty>
</template>

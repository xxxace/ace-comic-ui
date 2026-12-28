<script setup lang="ts">
import { AcButton } from '../../button'
import { AcDropdownMenu } from '../index'

const items = [
  { label: '编辑分镜', value: 'edit' },
  { label: '复制链接', value: 'copy' },
  { label: '', value: 'sep', separator: true },
  { label: '删除', value: 'delete', danger: true },
]
</script>

<template>
  <AcDropdownMenu :items="items">
    <AcButton>更多操作 ▾</AcButton>
  </AcDropdownMenu>
</template>

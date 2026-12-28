<script setup lang="ts">
import { ref } from 'vue'
import { AcButton } from '../../button'
import { AcCommand } from '../index'

const open = ref(false)
const items = [
  { id: 'theme', label: '切换暗黑模式', hint: 'T' },
  { id: 'new', label: '新建漫画分镜', hint: 'N' },
]
</script>

<template>
  <div>
    <AcButton @click="open = true">打开命令面板</AcButton>
    <AcCommand v-model:open="open" :items="items" />
  </div>
</template>

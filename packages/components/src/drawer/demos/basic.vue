<script setup lang="ts">
import { ref } from 'vue'
import { AcButton } from '../../button'
import { AcDrawer } from '../index'

const open = ref(false)
</script>

<template>
  <div>
    <AcButton @click="open = true">打开侧边抽屉</AcButton>
    <AcDrawer v-model:open="open" title="章节设定" description="快速切换画风与网格">
      <p style="margin: 0">抽屉内容区域。</p>
    </AcDrawer>
  </div>
</template>

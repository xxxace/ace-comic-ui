<script setup lang="ts">
import { AcPanel } from '../index'
</script>

<template>
  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px">
    <AcPanel halftone="corner">
      <strong>分镜面板</strong>
      <p style="margin: 8px 0 0">角落渐隐网点 + 默认冷墨硬阴影。</p>
    </AcPanel>
    <AcPanel variant="impact" radius="lg" shadow="accent">
      <strong>爆裂焦点格</strong>
      <p style="margin: 8px 0 0">加粗 3px 墨线与电光蓝彩印硬阴影。</p>
    </AcPanel>
  </div>
</template>

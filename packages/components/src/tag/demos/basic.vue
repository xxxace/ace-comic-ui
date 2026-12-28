<script setup lang="ts">
import { AcTag } from '../index'
</script>

<template>
  <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center">
    <AcTag shape="rounded">PNG</AcTag>
    <AcTag shape="rounded" variant="outline" tone="impact">MP4 2.0 GB</AcTag>
    <AcTag tone="primary">连载中</AcTag>
    <AcTag tone="secondary">电青</AcTag>
    <AcTag variant="subtle" tone="primary" closable>可关闭标签</AcTag>
  </div>
</template>

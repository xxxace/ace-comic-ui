<script setup lang="ts">
import { AcTag } from '../../tag'
import { AcUpload } from '../index'
</script>

<template>
  <AcUpload accept=".png,.mp4" style="max-width: 340px">
    <div style="display: flex; gap: 8px; justify-content: center; margin-bottom: 6px">
      <AcTag shape="rounded" size="sm">PNG</AcTag>
      <AcTag shape="rounded" size="sm" variant="outline" tone="impact">MP4</AcTag>
    </div>
    <span>点击或拖拽素材至此</span>
  </AcUpload>
</template>

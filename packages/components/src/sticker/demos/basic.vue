<script setup lang="ts">
import { AcSticker } from '../index'
</script>

<template>
  <div style="display: flex; gap: 20px; padding: 12px">
    <AcSticker tone="primary" :tilt="-5">NEW</AcSticker>
    <AcSticker tone="secondary" draggable>拖拽贴纸</AcSticker>
  </div>
</template>

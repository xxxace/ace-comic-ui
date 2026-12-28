<script setup lang="ts">
import { AcSpeedLines } from '../index'
</script>

<template>
  <AcSpeedLines
    mode="focus"
    tone="primary"
    :opacity="0.35"
    style="padding: 40px 24px; border: 2px solid var(--ac-color-border); border-radius: 16px; text-align: center"
  >
    <strong>焦点集中线容器</strong>
  </AcSpeedLines>
</template>

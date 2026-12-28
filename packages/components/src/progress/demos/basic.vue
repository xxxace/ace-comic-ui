<script setup lang="ts">
import { AcProgress } from '../index'
</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 16px; max-width: 340px">
    <AcProgress :value="63" label="极速蓄能中" show-value />
    <AcProgress :value="92" tone="impact" striped label="连击能量槽" show-value />
  </div>
</template>

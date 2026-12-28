<script setup lang="ts">
import { AcAvatar } from '../index'
</script>

<template>
  <div style="display: flex; gap: 12px; align-items: center">
    <AcAvatar fallback="漫" size="sm" />
    <AcAvatar fallback="AC" size="md" />
    <AcAvatar fallback="主角" size="lg" shape="rounded" />
  </div>
</template>

<script setup lang="ts">
import { AcSkeleton } from '../index'
</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 10px; max-width: 280px">
    <AcSkeleton shape="circle" width="48px" height="48px" />
    <AcSkeleton width="60%" />
    <AcSkeleton shape="pill" height="14px" />
  </div>
</template>

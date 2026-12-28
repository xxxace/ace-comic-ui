<script setup lang="ts">
import { AcOnomatopoeia } from '../index'
</script>

<template>
  <div style="display: flex; flex-wrap: wrap; gap: 28px; align-items: center; padding: 12px">
    <AcOnomatopoeia text="咚!!" tone="ink" size="lg" pop />
    <AcOnomatopoeia text="满格!!" tone="primary" size="md" />
    <AcOnomatopoeia text="咔嚓!!" tone="impact" size="lg" />
    <AcOnomatopoeia text="咔哒!" tone="secondary" size="sm" />
  </div>
</template>

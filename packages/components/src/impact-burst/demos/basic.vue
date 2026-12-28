<script setup lang="ts">
import { AcButton } from '../../button'
import { AcImpactBurst } from '../index'
</script>

<template>
  <div style="padding: 64px 80px; display: flex; gap: 64px; flex-wrap: wrap; align-items: center">
    <AcImpactBurst tone="impact">
      <AcButton variant="primary">点击爆裂（纯图形）</AcButton>
    </AcImpactBurst>
    <AcImpactBurst tone="primary" sfx="咚!!">
      <AcButton variant="secondary" shadow="accent">点击爆裂（显式 SFX）</AcButton>
    </AcImpactBurst>
  </div>
</template>

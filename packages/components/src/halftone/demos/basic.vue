<script setup lang="ts">
import { AcHalftone } from '../index'
</script>

<template>
  <div style="display: flex; gap: 16px; flex-wrap: wrap">
    <AcHalftone
      placement="corner-br"
      style="inline-size: 200px; block-size: 110px; border: 2px solid var(--ac-color-border); border-radius: 12px; background: var(--ac-color-surface); padding: 14px"
    >
      <strong>右下网点阴影</strong>
    </AcHalftone>
    <AcHalftone
      placement="bottom-arc"
      density="medium"
      style="inline-size: 110px; block-size: 110px; border: 2px solid var(--ac-color-border); border-radius: 9999px; background: var(--ac-color-surface); display: grid; place-items: center"
    >
      <strong>弧底</strong>
    </AcHalftone>
  </div>
</template>

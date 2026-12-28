<script setup lang="ts">
import { AcPanel } from '../../panel'
import { AcComicGrid } from '../index'
</script>

<template>
  <AcComicGrid :columns="3">
    <AcPanel radius="none">分格 A</AcPanel>
    <AcPanel radius="none">分格 B</AcPanel>
    <AcPanel radius="none">分格 C</AcPanel>
  </AcComicGrid>
</template>

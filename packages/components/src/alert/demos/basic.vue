<script setup lang="ts">
import { AcAlert } from '../index'
</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 12px">
    <AcAlert tone="info" title="更新提示">新版本已支持零黄底冷白预设。</AcAlert>
    <AcAlert tone="danger" title="校验失败" closable>请检查必填字段。</AcAlert>
  </div>
</template>

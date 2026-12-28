<script setup lang="ts">
import { AcButton } from '../../button'
import { AcToast, useAcToast } from '../index'

const toast = useAcToast()
</script>

<template>
  <AcToast>
    <AcButton
      variant="primary"
      @click="
        toast.show({
          title: '已归档保存',
          description: '两条通知已移入归档箱。',
          tone: 'success',
          actionLabel: '撤销',
        })
      "
    >
      触发通知
    </AcButton>
  </AcToast>
</template>

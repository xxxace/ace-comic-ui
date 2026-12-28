<script setup lang="ts">
import { ref } from 'vue'
import { AcButton } from '../../button'
import { AcField } from '../../field'
import { AcInput } from '../../input'
import { AcForm } from '../index'

const name = ref('')
</script>

<template>
  <AcForm style="max-width: 360px">
    <AcField label="角色昵称" hint="2-16 个字符">
      <AcInput v-model="name" placeholder="输入昵称..." />
    </AcField>
    <AcButton type="submit" variant="primary">保存设定</AcButton>
  </AcForm>
</template>

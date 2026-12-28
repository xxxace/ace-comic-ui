<script setup lang="ts">
import { ref } from 'vue'
import { AcSwitch } from '../index'

const enabled = ref(true)
</script>

<template>
  <AcSwitch v-model="enabled" label="消息通知" checked-label="开" unchecked-label="关" />
</template>

<script setup lang="ts">
import { AcSpeechBubble } from '../index'
</script>

<template>
  <div style="display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-start">
    <AcSpeechBubble speaker="小漫" tail="bottom-start">今天把特效拉满？</AcSpeechBubble>
    <AcSpeechBubble variant="thought" tail="bottom-end" tone="secondary">
      冷白电青确实比黄底清爽多了……
    </AcSpeechBubble>
    <AcSpeechBubble variant="shout" tone="impact" shadow="accent" tail="start">
      咚！！爆裂登场！
    </AcSpeechBubble>
    <AcSpeechBubble variant="whisper" tail="top-start">（低声细语）</AcSpeechBubble>
    <AcSpeechBubble variant="narration" tone="ink">旁白：第二话，启程。</AcSpeechBubble>
  </div>
</template>

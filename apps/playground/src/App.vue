<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import MotionLab from './MotionLab.vue'
import ReelStage from './ReelStage.vue'
import {
  AcBadge,
  AcButton,
  AcCard,
  AcConfigProvider,
  AcDialog,
  AcDialogClose,
  AcDialogContent,
  AcDialogDescription,
  AcDialogRoot,
  AcDialogTitle,
  AcDialogTrigger,
  AcDivider,
  AcHalftone,
  AcIcon,
  AcImpactBurst,
  AcOnomatopoeia,
  AcPanel,
  AcSpeechBubble,
  AcSpeedLines,
  AcTag,
} from 'ace-comic-ui'

const theme = ref<'light' | 'dark'>('light')
const preset = ref<'default' | 'crimson' | 'cyber' | 'mono'>('default')
const dialogOpen = ref(false)
const composedOpen = ref(false)
const bellCount = ref(3)
const presets = ['default', 'crimson', 'cyber', 'mono'] as const
const activeTab = ref<'showcase' | 'lab' | 'reel'>(
  typeof window !== 'undefined'
    ? new URLSearchParams(window.location.search).get('mode') === 'reel' ||
      window.location.hash === '#reel'
      ? 'reel'
      : window.location.hash === '#lab' ||
          new URLSearchParams(window.location.search).get('tab') === 'lab'
        ? 'lab'
        : 'showcase'
    : 'showcase',
)

function setTab(next: 'showcase' | 'lab' | 'reel') {
  activeTab.value = next
  if (typeof window !== 'undefined') {
    window.location.hash = next === 'lab' ? '#lab' : next === 'reel' ? '#reel' : ''
  }
}

function syncTabFromHash() {
  activeTab.value =
    window.location.hash === '#reel'
      ? 'reel'
      : window.location.hash === '#lab'
        ? 'lab'
        : 'showcase'
}

onMounted(() => {
  window.addEventListener('hashchange', syncTabFromHash)
})

onBeforeUnmount(() => {
  window.removeEventListener('hashchange', syncTabFromHash)
})
</script>

<template>
  <ReelStage v-if="activeTab === 'reel'" />
  <MotionLab v-else-if="activeTab === 'lab'" />
  <AcConfigProvider v-else :theme="theme" :preset="preset" class="pg-shell">
    <main class="pg-main">
      <header class="pg-header">
        <div>
          <h1 class="pg-title">ace-comic-ui — Comic Impact Controls</h1>
          <p class="pg-sub">冷白中性漫画基底（零黄底） · {{ theme }} / {{ preset }}</p>
        </div>
        <div class="pg-row">
          <AcButton size="sm" variant="secondary" shadow="accent" @click="setTab('lab')">
            Motion Lab
          </AcButton>
          <AcButton size="sm" @click="theme = theme === 'light' ? 'dark' : 'light'">
            切换 {{ theme === 'light' ? '暗黑' : '亮色' }}
          </AcButton>
          <AcButton
            v-for="item in presets"
            :key="item"
            size="sm"
            :variant="preset === item ? 'primary' : 'default'"
            @click="preset = item"
          >
            {{ item }}
          </AcButton>
        </div>
      </header>

      <AcPanel halftone="corner" radius="lg" padding="lg">
        <div class="pg-stack">
          <div class="pg-row pg-between">
            <h2 class="pg-section-title">点击爆裂反馈（AcImpactBurst & AcButton burst）</h2>
            <AcOnomatopoeia text="咚!!" tone="impact" size="sm" />
          </div>
          <div class="pg-row pg-burst-row">
            <AcImpactBurst tone="impact">
              <AcButton variant="primary" size="lg">必杀确认（纯图形炸开）</AcButton>
            </AcImpactBurst>
            <AcImpactBurst tone="primary" sfx="咚!!">
              <AcButton variant="secondary" size="lg" shadow="accent">爆裂（显式 SFX）</AcButton>
            </AcImpactBurst>
            <AcButton variant="impact" shadow="accent" burst>轻量尖刺反馈</AcButton>
            <AcBadge :value="bellCount" tone="impact">
              <AcButton icon-only aria-label="通知" @click="bellCount += 1">
                <AcIcon :size="18">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.2"
                    aria-hidden="true"
                  >
                    <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                  </svg>
                </AcIcon>
              </AcButton>
            </AcBadge>
          </div>
        </div>
      </AcPanel>

      <div class="pg-grid">
        <AcCard title="夏日相册" subtitle="248 FILES">
          <template #extra>
            <AcButton size="sm" variant="impact">删除</AcButton>
          </template>
          <p class="pg-p">默认纯白卡片面，无多余网点噪点。</p>
          <template #footer>
            <AcTag shape="rounded" size="sm">PNG</AcTag>
            <AcTag shape="rounded" size="sm" variant="outline" tone="impact">MP4 2.0 GB</AcTag>
          </template>
        </AcCard>

        <AcCard title="收件箱 · 2" variant="impact" screentone="corner">
          <template #extra>
            <AcTag size="sm" tone="primary">新</AcTag>
          </template>
          <p class="pg-p">显式开启组件一体内嵌角网点阴影。</p>
          <template #footer>
            <AcButton size="sm" variant="ghost">撤销</AcButton>
            <AcButton size="sm" variant="primary" burst>归档</AcButton>
          </template>
        </AcCard>
      </div>

      <AcDivider variant="dashed" label="漫画分镜与原语" />

      <AcPanel variant="default" radius="lg" padding="lg">
        <div class="pg-stack">
          <h2 class="pg-section-title">AcSpeechBubble & AcHalftone & AcSpeedLines</h2>
          <div class="pg-row pg-bubbles">
            <AcSpeechBubble speaker="小漫" tail="bottom-start">今天把特效拉满？</AcSpeechBubble>
            <AcSpeechBubble variant="thought" tone="secondary" tail="bottom-end">
              冷白电青确实清爽多了……
            </AcSpeechBubble>
            <AcSpeechBubble variant="shout" tone="impact" shadow="accent" tail="start">
              咔哒!
            </AcSpeechBubble>
            <AcSpeechBubble variant="narration" tone="ink">旁白：第二话，启程。</AcSpeechBubble>
          </div>

          <div class="pg-grid">
            <AcSpeedLines mode="focus" tone="primary" :opacity="0.32" class="pg-fx-box">
              <AcOnomatopoeia text="满格!!" tone="primary" size="md" />
            </AcSpeedLines>
            <AcHalftone placement="bottom-arc" density="medium" class="pg-dial-box">
              <span class="pg-dial-label">弧底一体网点</span>
            </AcHalftone>
          </div>
        </div>
      </AcPanel>

      <AcPanel padding="lg">
        <div class="pg-row pg-between">
          <div>
            <h2 class="pg-section-title">AcDialog（双层 API + Teleport 主题透传）</h2>
            <p class="pg-sub">已通过 Playwright Chromium + axe-core 无障碍与焦点陷阱验证。</p>
          </div>
          <div class="pg-row">
            <AcButton variant="primary" @click="dialogOpen = true">打开便捷弹窗</AcButton>
            <AcDialogRoot v-model:open="composedOpen">
              <AcDialogTrigger as-child>
                <AcButton variant="secondary" shadow="accent">打开组合弹窗</AcButton>
              </AcDialogTrigger>
              <AcDialogContent variant="impact" show-close>
                <AcDialogTitle>自定义分镜弹窗</AcDialogTitle>
                <AcDialogDescription>
                  扁平子组件组合 + 自动继承 {{ theme }}/{{ preset }}。
                </AcDialogDescription>
                <AcSpeechBubble tail="bottom-start">Teleport 浮层不会丢主题！</AcSpeechBubble>
                <div class="pg-row" style="justify-content: flex-end">
                  <AcDialogClose as-child>
                    <AcButton variant="primary">收起</AcButton>
                  </AcDialogClose>
                </div>
              </AcDialogContent>
            </AcDialogRoot>
          </div>
        </div>
      </AcPanel>

      <AcDialog
        v-model:open="dialogOpen"
        title="任务完成！"
        description="获得隐藏漫画分镜 ×1"
        variant="impact"
      >
        <p class="pg-p">当前弹窗自动继承 {{ theme }} 模式与 {{ preset }} 主题预设。</p>
        <template #footer>
          <AcButton variant="ghost" @click="dialogOpen = false">稍后再看</AcButton>
          <AcButton variant="primary" @click="dialogOpen = false">立即阅读</AcButton>
        </template>
      </AcDialog>
    </main>
  </AcConfigProvider>
</template>

<style scoped>
.pg-shell {
  min-height: 100vh;
  padding: 2rem;
}

.pg-main {
  max-width: 980px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.pg-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.pg-title {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 900;
}

.pg-sub {
  margin: 0.25rem 0 0;
  color: var(--ac-color-ink-muted);
  font-size: 0.875rem;
}

.pg-section-title {
  margin: 0;
  font-size: 1rem;
  font-weight: 800;
}

.pg-stack {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.pg-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
}

.pg-between {
  justify-content: space-between;
}

.pg-burst-row {
  padding: 28px 24px;
  gap: 28px;
}

.pg-bubbles {
  align-items: flex-start;
  gap: 1.25rem;
}

.pg-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.25rem;
}

.pg-p {
  margin: 0;
}

.pg-fx-box {
  padding: 28px 20px;
  border: var(--ac-border-width-default) solid var(--ac-color-border);
  border-radius: var(--ac-radius-panel);
  background: var(--ac-color-surface);
  display: grid;
  place-items: center;
}

.pg-dial-box {
  padding: 28px 20px;
  border: var(--ac-border-width-default) solid var(--ac-color-border);
  border-radius: var(--ac-radius-panel);
  background: var(--ac-color-surface);
  display: grid;
  place-items: center;
}

.pg-dial-label {
  font-weight: 800;
  font-size: 0.875rem;
}
</style>

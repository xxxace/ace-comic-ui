<script setup lang="ts">
import { computed, onDeactivated, onScopeDispose, ref, useTemplateRef, watch } from 'vue'
import { useLocale, useReducedMotion } from '@ace-comic/hooks'
import AcFxCelDebris from './CelDebris.vue'
import { AcOnomatopoeia } from '../../onomatopoeia'

defineOptions({ name: 'AcFxTearSplit' })

const {
  torn = false,
  collapsed = false,
  sfx = undefined,
  undoLabel = undefined,
  removedLabel = undefined,
  seed = 11,
} = defineProps<{
  torn?: boolean
  collapsed?: boolean
  sfx?: boolean | 'auto' | string
  undoLabel?: string
  removedLabel?: string
  seed?: number
}>()

const emit = defineEmits<{
  undo: []
}>()

const locale = useLocale()
const reduced = useReducedMotion()
const contentRef = useTemplateRef<HTMLDivElement>('contentRef')

const animating = ref(false)
const seq = ref(0)
const capturedHeight = ref<number | undefined>(undefined)
let tearTimer: ReturnType<typeof setTimeout> | undefined

function clearTimer() {
  if (tearTimer !== undefined) {
    clearTimeout(tearTimer)
    tearTimer = undefined
  }
}

watch(
  () => torn,
  (isTorn) => {
    clearTimer()
    if (isTorn) {
      // Preserve exact pre-tear card height for CLS=0 ghost slot
      const h = contentRef.value?.offsetHeight
      if (h && h > 0) capturedHeight.value = h

      if (!reduced.value) {
        seq.value += 1
        animating.value = true
        tearTimer = setTimeout(() => {
          animating.value = false
          tearTimer = undefined
        }, 800)
      } else {
        animating.value = false
      }
    } else {
      animating.value = false
    }
  },
  { flush: 'pre' },
)

onDeactivated(clearTimer)
onScopeDispose(clearTimer)

const displayUndo = computed(() => undoLabel ?? locale.value.undo)
const displayRemoved = computed(() => removedLabel ?? locale.value.removed)
const displaySfx = computed(() => {
  if (sfx === true || sfx === 'auto') return locale.value.sfx.tear
  if (typeof sfx === 'string' && sfx !== '') return sfx
  return undefined
})
const ghostStyle = computed(() =>
  capturedHeight.value ? { minBlockSize: `${capturedHeight.value}px` } : undefined,
)
</script>

<template>
  <div :class="['ac-fx-tear', collapsed ? 'is-collapsed' : undefined]">
    <div class="ac-fx-tear__inner">
      <!-- Live intact content -->
      <div v-if="!torn" ref="contentRef" class="ac-fx-tear__content">
        <slot />
      </div>

      <!-- CLS=0 dashed ghost slot keeping exact card geometry with accessible Undo -->
      <div
        v-else
        class="ac-fx-tear__ghost"
        :style="ghostStyle"
        role="status"
        aria-live="polite"
      >
        <span class="ac-fx-tear__ghost-text">{{ displayRemoved }}</span>
        <button
          type="button"
          class="ac-fx-tear__undo"
          @click="emit('undo')"
        >
          {{ displayUndo }}
        </button>
      </div>

      <!-- Ephemeral z:20 sawtooth split halves + offset hard shadows + 3-layer crack + downward debris -->
      <div
        v-if="animating"
        :key="`tear-${seq}`"
        class="ac-fx-tear__fx"
        aria-hidden="true"
      >
        <div class="ac-fx-tear__half ac-fx-tear__half--left" inert>
          <svg
            class="ac-fx-tear__shadow-svg"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <polygon
              points="2,3 52,3 41,21 61,39 42,59 60,79 46,100 2,100"
              fill="var(--ac-color-shadow)"
            />
          </svg>
          <div class="ac-fx-tear__clip ac-fx-tear__clip--left">
            <slot name="snapshot-left">
              <slot name="snapshot">
                <div class="ac-fx-tear__sheet ac-fx-tear__sheet--left" />
              </slot>
            </slot>
          </div>
          <svg
            class="ac-fx-tear__seam-svg"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <polyline
              points="50,0 39,18 59,36 40,56 58,76 44,100"
              fill="none"
              stroke="var(--ac-color-border)"
              stroke-width="3"
              vector-effect="non-scaling-stroke"
              stroke-linejoin="round"
            />
          </svg>
        </div>

        <div class="ac-fx-tear__half ac-fx-tear__half--right" inert>
          <svg
            class="ac-fx-tear__shadow-svg"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <polygon
              points="52,3 100,3 100,100 46,100 60,79 42,59 61,39 41,21"
              fill="var(--ac-color-shadow)"
            />
          </svg>
          <div class="ac-fx-tear__clip ac-fx-tear__clip--right">
            <slot name="snapshot-right">
              <slot name="snapshot">
                <div class="ac-fx-tear__sheet ac-fx-tear__sheet--right" />
              </slot>
            </slot>
          </div>
          <svg
            class="ac-fx-tear__seam-svg"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <polyline
              points="50,0 39,18 59,36 40,56 58,76 44,100"
              fill="none"
              stroke="var(--ac-color-border)"
              stroke-width="3"
              vector-effect="non-scaling-stroke"
              stroke-linejoin="round"
            />
          </svg>
        </div>

        <svg
          class="ac-fx-tear__crack"
          viewBox="0 0 96 120"
          xmlns="http://www.w3.org/2000/svg"
        >
          <polyline
            points="48,0 32,22 62,46 34,72 60,96 42,120"
            fill="none"
            stroke="var(--ac-color-ink)"
            stroke-width="7"
            stroke-linejoin="round"
            stroke-linecap="round"
          />
          <polyline
            points="48,0 32,22 62,46 34,72 60,96 42,120"
            fill="none"
            stroke="var(--ac-color-impact)"
            stroke-width="4.2"
            stroke-linejoin="round"
            stroke-linecap="round"
          />
          <polyline
            points="48,0 32,22 62,46 34,72 60,96 42,120"
            fill="none"
            stroke="var(--ac-color-surface)"
            stroke-width="1.6"
            stroke-linejoin="round"
          />
        </svg>

        <AcFxCelDebris :count="8" plane="all" :seed="seed" :spread="0.82" />
        <span v-if="displaySfx" class="ac-fx-tear__sfx">
          <AcOnomatopoeia
            :text="displaySfx"
            tone="impact"
            size="lg"
            :slash="true"
            :droplets="true"
            fade-mode="two-stage"
            fade-curve="short"
            :fade-duration-ms="760"
            decorative
          />
        </span>
      </div>
    </div>
  </div>
</template>

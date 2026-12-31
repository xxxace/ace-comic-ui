<script setup lang="ts">
import { computed } from 'vue'

defineOptions({ name: 'AcFxCelDebris' })

const {
  count = 10,
  plane = 'all',
  seed = 7,
  spread = 1,
} = defineProps<{
  count?: 4 | 6 | 8 | 10 | 12
  plane?: 'back' | 'front' | 'all'
  seed?: number
  spread?: number
}>()

interface ShardShape {
  lit: string
  shade: string
  baseSize: number
}

/**
 * 3 clean manga 2-value cel-shaded rubble shapes (paper-white lit facet + ink shadow facet).
 * Light vector locked top-left -> bottom-right matching global +3px/+3px hard shadows.
 */
const SHAPES: readonly ShardShape[] = [
  {
    lit: '12,2 22,9 18,21 6,19 2,8',
    shade: '12,2 22,9 18,21 12,13',
    baseSize: 16,
  },
  {
    lit: '3,4 19,2 21,15 8,21',
    shade: '19,2 21,15 8,21 13,11',
    baseSize: 12,
  },
  {
    lit: '11,2 22,12 13,22 3,13',
    shade: '11,2 22,12 13,22 12,12',
    baseSize: 8,
  },
]

interface DebrisSpec {
  x: number
  y0: number
  fall: number
  delay: number
  front: boolean
  life: 'early' | 'mid' | 'late'
  shapeIdx: number
  sizeScale: number
}

/**
 * Gravity-first ballistic fan (10 pieces):
 * Low horizontal pop (y0 in -14..+14px) followed by decisive downward-and-outward
 * rubble plunge (finalY = +116..+144px at spread=1). Zero sky-high floating rocks!
 * First 6 indices form a balanced left/right downward fan for TearSplit/AcResult/AcKnob.
 */
const PRESET_VECTORS: readonly DebrisSpec[] = [
  { x: -124, y0: -10, fall: 132, delay: 8, front: true, life: 'late', shapeIdx: 0, sizeScale: 1.05 },
  { x: 132, y0: -14, fall: 140, delay: 16, front: false, life: 'late', shapeIdx: 0, sizeScale: 1.1 },
  { x: 106, y0: 6, fall: 132, delay: 28, front: true, life: 'late', shapeIdx: 0, sizeScale: 0.94 },

  { x: -92, y0: 8, fall: 134, delay: 0, front: false, life: 'mid', shapeIdx: 1, sizeScale: 1.0 },
  { x: -48, y0: 14, fall: 130, delay: 22, front: false, life: 'mid', shapeIdx: 1, sizeScale: 0.95 },
  { x: 54, y0: 12, fall: 126, delay: 12, front: false, life: 'mid', shapeIdx: 1, sizeScale: 0.92 },

  { x: 18, y0: 14, fall: 124, delay: 36, front: true, life: 'mid', shapeIdx: 1, sizeScale: 0.86 },
  { x: -146, y0: 0, fall: 116, delay: 6, front: false, life: 'early', shapeIdx: 2, sizeScale: 0.92 },
  { x: 152, y0: -4, fall: 120, delay: 0, front: false, life: 'early', shapeIdx: 2, sizeScale: 0.88 },
  { x: -66, y0: 10, fall: 108, delay: 10, front: false, life: 'early', shapeIdx: 2, sizeScale: 0.84 },
]

interface DebrisPiece {
  id: number
  shape: ShardShape
  size: number
  isFront: boolean
  life: 'early' | 'mid' | 'late'
  tx: string
  ty0: string
  fall: string
  rot: string
  delay: string
}

function pseudo(index: number): number {
  const x = Math.sin(seed * 12.9898 + index * 78.233) * 43758.5453
  return x - Math.floor(x)
}

const pieces = computed<DebrisPiece[]>(() => {
  const list: DebrisPiece[] = []
  for (let i = 0; i < count; i += 1) {
    const v = PRESET_VECTORS[i % PRESET_VECTORS.length]!
    const jitterX = (pseudo(i) - 0.5) * 12
    const jitterY = (pseudo(i + 31) - 0.5) * 6
    const isRight = v.x >= 0
    const rotMag = 160 + Math.round(pseudo(i + 17) * 180)
    const shape = SHAPES[v.shapeIdx]!
    const piece: DebrisPiece = {
      id: i,
      shape,
      size: Math.round(shape.baseSize * v.sizeScale),
      isFront: v.front,
      life: v.life,
      tx: `${Math.round((v.x + jitterX) * spread)}px`,
      ty0: `${Math.round((v.y0 + jitterY) * spread)}px`,
      fall: `${Math.round(v.fall * spread)}px`,
      rot: `${isRight ? rotMag : -rotMag}deg`,
      delay: `${v.delay}ms`,
    }
    if (plane === 'all' || (plane === 'front' ? piece.isFront : !piece.isFront)) {
      list.push(piece)
    }
  }
  return list
})
</script>

<template>
  <span
    v-for="p in pieces"
    :key="p.id"
    :class="['ac-fx-debris', `ac-fx-debris--${p.life}`]"
    aria-hidden="true"
    :style="{
      '--ac-fx-debris-tx': p.tx,
      '--ac-fx-debris-ty0': p.ty0,
      '--ac-fx-debris-fall': p.fall,
      '--ac-fx-debris-rot': p.rot,
      '--ac-fx-debris-delay': p.delay,
    }"
  >
    <svg
      class="ac-fx-debris__y"
      :width="p.size"
      :height="p.size"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <polygon class="ac-fx-debris__lit" :points="p.shape.lit" />
      <polygon class="ac-fx-debris__shade" :points="p.shape.shade" />
    </svg>
  </span>
</template>

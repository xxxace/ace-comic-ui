import type { PtAttrs } from '../_internal/pt'

export type AcImpactBurstTone = 'impact' | 'primary' | 'secondary' | 'ink'
export type AcImpactBurstIntensity = 'sm' | 'md' | 'lg'
export type AcImpactBurstSlotKey = 'root' | 'stage' | 'sfx'

export interface AcImpactBurstProps {
  /** Color theme of burst rays and flying shards (zero yellow). */
  tone?: AcImpactBurstTone
  /** Explosion radius scale. */
  intensity?: AcImpactBurstIntensity
  /** Automatically trigger burst on child click (default `true`). */
  triggerOnClick?: boolean
  /** Optional explicit SFX text shown above the burst. Never auto-invents text. */
  sfx?: string
  /** Whether dust puff clouds render alongside starburst rays. */
  puffs?: boolean
  /** Whether small angular ink debris chips fly outward. */
  shards?: boolean
  /** Disable burst FX entirely. */
  disabled?: boolean
  /** PassThrough attrs merged safely onto internal semantic slots. */
  pt?: Partial<Record<AcImpactBurstSlotKey, PtAttrs>>
}

export interface AcImpactBurstExpose {
  /** Programmatically fire a one-shot comic burst. */
  trigger: () => void
}

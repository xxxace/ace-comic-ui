import type { PtAttrs } from '../_internal/pt'

export type AcImpactBurstTone = 'impact' | 'primary' | 'secondary' | 'ink'
export type AcImpactBurstIntensity = 'sm' | 'md' | 'lg'
export type AcImpactBurstShape = 'pill' | 'circle'
export type AcImpactBurstSfxPlacement = 'top' | 'top-start' | 'top-end'
export type AcImpactBurstTier = 'hero' | 'feedback'
export type AcImpactBurstSlotKey = 'root' | 'stage' | 'sfx'

export interface AcImpactBurstProps {
  /** Color theme of burst rays and flying shards (zero yellow). */
  tone?: AcImpactBurstTone
  /** Explosion radius scale. */
  intensity?: AcImpactBurstIntensity
  /** Starburst envelope shape matched to the wrapped control. */
  shape?: AcImpactBurstShape
  /** Timeline duration preset (`hero`: 1333ms 30fps floor, `feedback`: 560ms). */
  tier?: AcImpactBurstTier
  /** Automatically trigger burst on child click (default `true`). */
  triggerOnClick?: boolean
  /** Optional explicit SFX text shown above the burst. Never auto-invents text. */
  sfx?: string
  /** Anchor placement for SFX sticker (`top` matches reference hero, `top-end` avoids stacked labels). */
  sfxPlacement?: AcImpactBurstSfxPlacement
  /** Whether dust puff clouds render alongside starburst rays (solid -> overlapping rings morph). */
  puffs?: boolean
  /** Whether two-tone cel-shaded debris shards fly outward with gravity tumble. */
  shards?: boolean
  /** Whether outer detached flying speed dashes render on the starburst. */
  flyingDashes?: boolean
  /** Optional diagonal white blade slash notch on explicit SFX text. */
  slash?: boolean
  /** Optional teardrop ink droplets flanking explicit SFX text. */
  droplets?: boolean
  /**
   * Opt-in 1-frame (33ms) high-contrast polarity impact flash (default `false`).
   * Strictly gated by WCAG 2.3.1 (< 3Hz global Document cooldown), user-initiated click only,
   * never fires on repeat keys or reduced-motion/forced-colors.
   */
  impactFrame?: boolean
  /** Deterministic SSR-safe debris scatter seed. */
  seed?: number
  /** Disable burst FX entirely. */
  disabled?: boolean
  /** PassThrough attrs merged safely onto internal semantic slots. */
  pt?: Partial<Record<AcImpactBurstSlotKey, PtAttrs>>
}

export interface AcImpactBurstExpose {
  /** Programmatically fire a one-shot comic burst (never triggers impactFrame unless user-initiated). */
  trigger: () => void
  /** Immediately abort an active burst and settle cleanly. */
  cancel: () => void
  /** Reset lifecycle state back to idle. */
  reset: () => void
}

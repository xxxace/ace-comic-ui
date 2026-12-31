import type { PtAttrs } from '../_internal/pt'

export type AcOnomatopoeiaTone = 'ink' | 'primary' | 'secondary' | 'impact'
export type AcOnomatopoeiaSize = 'sm' | 'md' | 'lg' | 'xl'
export type AcOnomatopoeiaMode = 'pop' | 'echo' | 'arc-stamp'
export type AcOnomatopoeiaFadeMode = 'none' | 'two-stage'
export type AcOnomatopoeiaSlotKey = 'root' | 'text'

export interface AcOnomatopoeiaItem {
  text: string
  tone?: AcOnomatopoeiaTone
  size?: AcOnomatopoeiaSize
  offsetX?: number
  offsetY?: number
  rotateDeg?: number
  scale?: number
  delayMs?: number
}

export interface AcOnomatopoeiaProps {
  /** Explicit SFX text. Never auto-generates placeholder text if omitted. */
  text?: string
  /** Color tone for fill and accent backing. */
  tone?: AcOnomatopoeiaTone
  /** Display scale. */
  size?: AcOnomatopoeiaSize
  /** Rotates text with comic SFX tilt (`--ac-fx-sfx-tilt` when true). */
  tilted?: boolean
  /** Plays a one-shot pop entrance animation on mount (respects reduced motion). */
  pop?: boolean
  /** Layout mode for single word pop, stacked echo (`叮铃`), or escalating arc (`轰→轰→轰!!`). */
  mode?: AcOnomatopoeiaMode
  /** Optional sequence items for `echo` or `arc-stamp` modes. */
  items?: readonly AcOnomatopoeiaItem[]
  /** Optional diagonal white blade slash notch (auto-suppressed on `sm` and multi-letter Latin text). */
  slash?: boolean
  /** Optional flanking teardrop ink droplets. */
  droplets?: boolean
  /** Two-stage opacity-crossfade greyout fade synced with burst timeline (zero `color` shadow repaint). */
  fadeMode?: AcOnomatopoeiaFadeMode
  /** Curve pacing for `two-stage` fade (`hero` for 933-1333ms; `short` keeps charcoal visible ~165ms on 560-760ms FX). */
  fadeCurve?: 'hero' | 'short'
  /** Total duration in ms for `two-stage` fade choreography (default `1333`). */
  fadeDurationMs?: number
  /** Marks the SFX element as purely decorative (`aria-hidden="true"`). */
  decorative?: boolean
  /** PassThrough attrs merged safely onto internal semantic slots. */
  pt?: Partial<Record<AcOnomatopoeiaSlotKey, PtAttrs>>
}

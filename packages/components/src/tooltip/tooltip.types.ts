import type { PtAttrs } from '../_internal/pt'

export type AcTooltipSide = 'top' | 'right' | 'bottom' | 'left'
export type AcTooltipTone = 'ink' | 'surface' | 'primary'
export type AcTooltipSlotKey = 'content' | 'arrow'

export interface AcTooltipProps {
  /** Hint text displayed inside the tooltip bubble. */
  content?: string
  side?: AcTooltipSide
  sideOffset?: number
  delayDuration?: number
  tone?: AcTooltipTone
  disabled?: boolean
  teleportTo?: string | HTMLElement
  pt?: Partial<Record<AcTooltipSlotKey, PtAttrs>>
}

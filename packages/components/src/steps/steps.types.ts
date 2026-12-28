import type { PtAttrs } from '../_internal/pt'

export interface AcStepItem {
  title: string
  description?: string
}

export type AcStepsSlotKey = 'root' | 'item' | 'index' | 'title'

export interface AcStepsProps {
  items: AcStepItem[]
  current?: number
  pt?: Partial<Record<AcStepsSlotKey, PtAttrs>>
}

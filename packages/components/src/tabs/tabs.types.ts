import type { PtAttrs } from '../_internal/pt'

export interface AcTabItem {
  label: string
  value: string
  disabled?: boolean
}

export type AcTabsSlotKey = 'root' | 'list' | 'trigger' | 'content'

export interface AcTabsProps {
  items?: AcTabItem[]
  pt?: Partial<Record<AcTabsSlotKey, PtAttrs>>
}

import type { PtAttrs } from '../_internal/pt'

export interface AcAccordionItem {
  value: string
  title: string
  content: string
  disabled?: boolean
}

export type AcAccordionSlotKey = 'root' | 'item' | 'trigger' | 'content'

export interface AcAccordionProps {
  items: AcAccordionItem[]
  type?: 'single' | 'multiple'
  collapsible?: boolean
  pt?: Partial<Record<AcAccordionSlotKey, PtAttrs>>
}

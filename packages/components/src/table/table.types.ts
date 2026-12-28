import type { PtAttrs } from '../_internal/pt'

export interface AcTableColumn {
  key: string
  label: string
  align?: 'start' | 'center' | 'end'
}

export type AcTableRow = Record<string, string | number | boolean | null | undefined>
export type AcTableSlotKey = 'root' | 'table' | 'th' | 'td'

export interface AcTableProps {
  columns: AcTableColumn[]
  rows: AcTableRow[]
  caption?: string
  striped?: boolean
  pt?: Partial<Record<AcTableSlotKey, PtAttrs>>
}

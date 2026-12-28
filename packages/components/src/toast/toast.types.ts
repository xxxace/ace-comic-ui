import type { InjectionKey, Ref } from 'vue'

export type AcToastTone = 'default' | 'primary' | 'success' | 'warning' | 'danger'

export interface AcToastOptions {
  title: string
  description?: string
  tone?: AcToastTone
  duration?: number
  actionLabel?: string
  onAction?: () => void
}

export interface AcToastItem extends AcToastOptions {
  id: number
  open: boolean
}

export interface AcToastBus {
  items: Ref<AcToastItem[]>
  show: (options: AcToastOptions | string) => number
  dismiss: (id: number) => void
  clear: () => void
}

export interface AcToastProps {
  /** Maximum duration in ms before auto-dismiss. */
  duration?: number
  /** Viewport position. */
  position?: 'top-end' | 'bottom-end' | 'bottom-center'
}

export const AC_TOAST_KEY: InjectionKey<AcToastBus> = Symbol('ac-toast')

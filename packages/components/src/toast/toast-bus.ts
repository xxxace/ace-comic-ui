import { inject, ref } from 'vue'
import { AC_TOAST_KEY, type AcToastBus, type AcToastItem, type AcToastOptions } from './toast.types'

let nextToastId = 1
let clientFallbackBus: AcToastBus | undefined

/**
 * Creates an isolated reactive toast bus (SSR-safe per-instance).
 */
export function createComicFeedback(): AcToastBus {
  const items = ref<AcToastItem[]>([])

  const bus: AcToastBus = {
    items,
    show(input: AcToastOptions | string) {
      const opts: AcToastOptions = typeof input === 'string' ? { title: input } : input
      const id = nextToastId++
      items.value = [...items.value, { ...opts, id, open: true }]
      return id
    },
    dismiss(id: number) {
      items.value = items.value.filter((item) => item.id !== id)
    },
    clear() {
      items.value = []
    },
  }

  return bus
}

export function registerClientToastBus(bus: AcToastBus) {
  if (typeof window !== 'undefined') {
    clientFallbackBus = bus
  }
}

export function unregisterClientToastBus(bus: AcToastBus) {
  if (clientFallbackBus === bus) {
    clientFallbackBus = undefined
  }
}

/**
 * Injects the nearest `<AcToast>` bus, or returns a lazy client delegator that resolves
 * the active mounted bus at call time (safe when called in the same setup() as `<AcToast>`,
 * Pinia stores, or Axios interceptors).
 */
export function useAcToast(): AcToastBus {
  const injected = inject(AC_TOAST_KEY, undefined)
  if (injected) return injected
  const fallbackItems = ref<AcToastItem[]>([])
  return {
    items: fallbackItems,
    show(input: AcToastOptions | string) {
      if (typeof window !== 'undefined' && clientFallbackBus) {
        return clientFallbackBus.show(input)
      }
      return 0
    },
    dismiss(id: number) {
      if (typeof window !== 'undefined' && clientFallbackBus) {
        clientFallbackBus.dismiss(id)
      }
    },
    clear() {
      if (typeof window !== 'undefined' && clientFallbackBus) {
        clientFallbackBus.clear()
      }
    },
  }
}

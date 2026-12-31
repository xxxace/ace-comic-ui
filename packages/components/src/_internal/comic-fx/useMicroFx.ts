import {
  onDeactivated,
  onScopeDispose,
  ref,
  toValue,
  type MaybeRefOrGetter,
  type Ref,
} from 'vue'
import { useReducedMotion } from '@ace-comic/hooks'

export interface UseMicroFxOptions {
  /** One-shot feedback duration in ms (clamped between 220 and 900). */
  durationMs?: MaybeRefOrGetter<number>
  disabled?: MaybeRefOrGetter<boolean>
}

export interface UseMicroFxReturn {
  active: Readonly<Ref<boolean>>
  seq: Readonly<Ref<number>>
  trigger: () => boolean
  cancel: () => void
}

/**
 * Lightweight 450-700ms feedback FX state controller for A2/A4 components.
 * Zero overlapping timers, SSR-safe, auto-cleans on KeepAlive deactivate / unmount.
 */
export function useMicroFx(options: UseMicroFxOptions = {}): UseMicroFxReturn {
  const reduced = useReducedMotion()
  const active = ref(false)
  const seq = ref(0)
  let timer: ReturnType<typeof setTimeout> | undefined

  function cancel() {
    if (timer !== undefined) {
      clearTimeout(timer)
      timer = undefined
    }
    active.value = false
  }

  function trigger(): boolean {
    if (toValue(options.disabled) || reduced.value) return false
    cancel()
    seq.value += 1
    active.value = true
    const raw = toValue(options.durationMs) ?? 560
    const ms = Math.min(900, Math.max(220, raw))
    timer = setTimeout(() => {
      active.value = false
      timer = undefined
    }, ms)
    return true
  }

  onDeactivated(cancel)
  onScopeDispose(cancel)

  return {
    active,
    seq,
    trigger,
    cancel,
  }
}

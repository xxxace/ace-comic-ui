import {
  computed,
  inject,
  onDeactivated,
  onScopeDispose,
  ref,
  toValue,
  watch,
  type ComputedRef,
  type InjectionKey,
  type MaybeRefOrGetter,
  type Ref,
} from 'vue'
import { useAcConfig, useReducedMotion } from '@ace-comic/hooks'
import {
  AC_MOTION_TIMELINES,
  resolveMotionStateAt,
  tryAcquireImpactFlash,
  type AcMotionPhase,
  type AcMotionPhaseTimings,
  type AcMotionSubStage,
  type AcMotionTier,
} from '@ace-comic/motion'

export interface AcMotionLabClock {
  /** When non-null, freezes state calculation at this exact elapsed timestamp (ms). */
  frozenMs: Ref<number | null>
  /** Global playback multiplier (1 = realtime, 4 = 0.25x slow-mo, 10 = 0.1x). */
  timeScale: Ref<number>
}

export const AC_MOTION_LAB_CLOCK_KEY: InjectionKey<AcMotionLabClock> =
  Symbol.for('ac-motion-lab-clock') as InjectionKey<AcMotionLabClock>

export interface UseMotionPhaseOptions {
  tier?: MaybeRefOrGetter<AcMotionTier>
  timings?: MaybeRefOrGetter<Partial<AcMotionPhaseTimings>>
  destructive?: MaybeRefOrGetter<boolean>
  /** Opt-in 1-frame negative impact flash; always false unless explicitly enabled and user-initiated. */
  impactFrame?: MaybeRefOrGetter<boolean>
  disabled?: MaybeRefOrGetter<boolean>
  onPhaseChange?: (phase: AcMotionPhase, prev: AcMotionPhase, seq: number) => void
  onSettled?: (seq: number) => void
  onDismissed?: (seq: number) => void
}

export interface TriggerMotionOptions {
  userInitiated?: boolean
  repeat?: boolean
}

export interface UseMotionPhaseReturn {
  phase: Readonly<Ref<AcMotionPhase>>
  subStage: Readonly<Ref<AcMotionSubStage>>
  seq: Readonly<Ref<number>>
  isActive: ComputedRef<boolean>
  isFxVisible: ComputedRef<boolean>
  isImpactFlashing: Readonly<Ref<boolean>>
  phaseAttrs: ComputedRef<{
    'data-motion-phase': AcMotionPhase
    'data-motion-substage': AcMotionSubStage
    'data-motion-tier': AcMotionTier
    'data-impact-flash'?: ''
  }>
  styleVars: ComputedRef<Record<string, string>>
  enterActive: () => void
  trigger: (opts?: TriggerMotionOptions) => boolean
  dismiss: () => void
  reset: () => void
  cancel: (snapTo?: 'idle' | 'settled' | 'dismissed') => void
}

const nowMs = (): number =>
  typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now()

function nextBoundaryAfter(
  elapsed: number,
  t: AcMotionPhaseTimings,
  flashEnabled: boolean,
): number | null {
  const boundaries = [
    flashEnabled ? Math.min(50, Math.max(0, t.impactFrameMs)) : 0,
    t.raysOutAtMs,
    t.raysEndMs,
    t.cloudMorphAtMs,
    t.cloudMorphAtMs + t.cloudMorphMs,
    t.endAtMs,
  ]
  for (const b of boundaries) {
    if (b > elapsed) return b
  }
  return null
}

export function useMotionPhase(options: UseMotionPhaseOptions = {}): UseMotionPhaseReturn {
  const cfg = useAcConfig()
  const reduced = useReducedMotion()
  const labClock = inject(AC_MOTION_LAB_CLOCK_KEY, undefined)

  const phase = ref<AcMotionPhase>('idle')
  const subStage = ref<AcMotionSubStage>('idle')
  const seq = ref(0)
  const isImpactFlashing = ref(false)
  const flashActiveForRun = ref(false)

  let startAt = 0
  let stepTimer: ReturnType<typeof setTimeout> | undefined
  let flashRaf: number | undefined

  const tier = computed<AcMotionTier>(() => toValue(options.tier) ?? 'hero')
  const destructive = computed(() => Boolean(toValue(options.destructive)))
  const disabled = computed(() => Boolean(toValue(options.disabled)))

  const resolvedTimings = computed<AcMotionPhaseTimings>(() => ({
    ...AC_MOTION_TIMELINES[tier.value],
    ...toValue(options.timings),
  }))

  const timeScale = computed(() => {
    const raw = labClock?.timeScale.value ?? 1
    return Number.isFinite(raw) && raw > 0 ? raw : 1
  })

  function clearHandles() {
    if (stepTimer !== undefined) {
      clearTimeout(stepTimer)
      stepTimer = undefined
    }
    if (
      flashRaf !== undefined &&
      typeof window !== 'undefined' &&
      typeof window.cancelAnimationFrame === 'function'
    ) {
      window.cancelAnimationFrame(flashRaf)
      flashRaf = undefined
    }
  }

  function applyState(nextPhase: AcMotionPhase, nextSub: AcMotionSubStage, runSeq: number) {
    const prev = phase.value
    phase.value = nextPhase
    subStage.value = nextSub
    isImpactFlashing.value = nextSub === 'flash'
    if (prev !== nextPhase) {
      options.onPhaseChange?.(nextPhase, prev, runSeq)
      if (nextPhase === 'settled') options.onSettled?.(runSeq)
      if (nextPhase === 'dismissed') options.onDismissed?.(runSeq)
    }
  }

  function scheduleNext(runSeq: number, t: AcMotionPhaseTimings, flashEnabled: boolean) {
    if (runSeq !== seq.value) return
    const frozen = labClock?.frozenMs.value
    if (frozen !== null && frozen !== undefined) {
      const labFlash =
        Boolean(toValue(options.impactFrame)) && (cfg?.impactFlash?.value ?? true)
      const state = resolveMotionStateAt(frozen, t, {
        destructive: destructive.value,
        flashEnabled: labFlash,
      })
      applyState(state.phase, state.subStage, runSeq)
      return
    }

    const elapsedReal = (nowMs() - startAt) / timeScale.value
    const state = resolveMotionStateAt(elapsedReal, t, {
      destructive: destructive.value,
      flashEnabled,
    })
    applyState(state.phase, state.subStage, runSeq)

    if (state.phase === 'settled' || state.phase === 'dismissed') {
      flashActiveForRun.value = false
      return
    }

    const nextB = nextBoundaryAfter(elapsedReal, t, flashEnabled)
    if (nextB === null) return
    const waitMs = Math.max(1, Math.round((nextB - elapsedReal) * timeScale.value))

    if (
      state.subStage === 'flash' &&
      typeof window !== 'undefined' &&
      typeof window.requestAnimationFrame === 'function'
    ) {
      // Keep flash strictly bounded to ~1 painted frame (min 33ms) on fast displays.
      flashRaf = window.requestAnimationFrame(() => {
        flashRaf = undefined
        stepTimer = setTimeout(() => {
          stepTimer = undefined
          scheduleNext(runSeq, t, flashEnabled)
        }, waitMs)
      })
      return
    }

    stepTimer = setTimeout(() => {
      stepTimer = undefined
      scheduleNext(runSeq, t, flashEnabled)
    }, waitMs)
  }

  function enterActive() {
    if (disabled.value || reduced.value) return
    clearHandles()
    applyState('active', 'idle', seq.value)
  }

  function trigger(triggerOpts: TriggerMotionOptions = {}): boolean {
    if (disabled.value) return false
    clearHandles()
    seq.value += 1
    const runSeq = seq.value

    const terminal: AcMotionPhase = destructive.value ? 'dismissed' : 'settled'
    if (reduced.value) {
      flashActiveForRun.value = false
      applyState(terminal, 'done', runSeq)
      return true
    }

    const t = resolvedTimings.value
    const flashAllowedByConfig = cfg?.impactFlash?.value ?? true
    const flashRequested = Boolean(toValue(options.impactFrame))
    const canFlash =
      flashRequested &&
      flashAllowedByConfig &&
      typeof document !== 'undefined' &&
      tryAcquireImpactFlash(document, {
        userInitiated: Boolean(triggerOpts.userInitiated),
        repeat: Boolean(triggerOpts.repeat),
        minCooldownMs: cfg?.impactFlashCooldownMs?.value,
      })

    flashActiveForRun.value = canFlash
    startAt = nowMs()
    scheduleNext(runSeq, t, canFlash)
    return true
  }

  function dismiss() {
    clearHandles()
    seq.value += 1
    flashActiveForRun.value = false
    applyState('dismissed', 'done', seq.value)
  }

  function reset() {
    clearHandles()
    flashActiveForRun.value = false
    applyState('idle', 'idle', seq.value)
  }

  function cancel(snapTo: 'idle' | 'settled' | 'dismissed' = 'settled') {
    clearHandles()
    flashActiveForRun.value = false
    applyState(snapTo, snapTo === 'idle' ? 'idle' : 'done', seq.value)
  }

  const onVisibilityChange = () => {
    if (
      typeof document !== 'undefined' &&
      document.hidden &&
      (phase.value === 'impact' || phase.value === 'hold' || phase.value === 'dissipate')
    ) {
      cancel(destructive.value ? 'dismissed' : 'settled')
    }
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onVisibilityChange)
  }

  watch([disabled, reduced], ([isDisabled, isReduced]) => {
    if (
      (isDisabled || isReduced) &&
      (phase.value === 'impact' || phase.value === 'hold' || phase.value === 'dissipate')
    ) {
      cancel(destructive.value ? 'dismissed' : 'settled')
    }
  })

  if (labClock) {
    watch(
      () => labClock.frozenMs.value,
      (frozen) => {
        if (frozen === null || frozen === undefined) return
        if (phase.value === 'idle') return
        clearHandles()
        const state = resolveMotionStateAt(frozen, resolvedTimings.value, {
          destructive: destructive.value,
          flashEnabled: Boolean(toValue(options.impactFrame)) && (cfg?.impactFlash?.value ?? true),
        })
        applyState(state.phase, state.subStage, seq.value)
      },
    )
  }

  onDeactivated(() => {
    if (phase.value === 'impact' || phase.value === 'hold' || phase.value === 'dissipate') {
      cancel(destructive.value ? 'dismissed' : 'settled')
    }
  })

  onScopeDispose(() => {
    clearHandles()
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  })

  const isActive = computed(() => phase.value === 'active')
  const isFxVisible = computed(
    () => phase.value === 'impact' || phase.value === 'hold' || phase.value === 'dissipate',
  )

  const phaseAttrs = computed(() => {
    const base: {
      'data-motion-phase': AcMotionPhase
      'data-motion-substage': AcMotionSubStage
      'data-motion-tier': AcMotionTier
      'data-impact-flash'?: ''
    } = {
      'data-motion-phase': phase.value,
      'data-motion-substage': subStage.value,
      'data-motion-tier': tier.value,
    }
    if (isImpactFlashing.value) base['data-impact-flash'] = ''
    return base
  })

  const styleVars = computed<Record<string, string>>(() => {
    const t = resolvedTimings.value
    return {
      '--ac-fx-total-dur': `${t.endAtMs}ms`,
      '--ac-fx-flash-dur': `${Math.max(33, t.impactFrameMs)}ms`,
    }
  })

  return {
    phase,
    subStage,
    seq,
    isActive,
    isFxVisible,
    isImpactFlashing,
    phaseAttrs,
    styleVars,
    enterActive,
    trigger,
    dismiss,
    reset,
    cancel,
  }
}

/**
 * Comic motion preset tokens synced with @ace-comic/tokens (DESIGN.md §7 & MOTION-AND-STATES.md v3.0).
 * Pure TypeScript (zero Vue/DOM top-level dependencies) so the DAG stays clean.
 */
export const AC_MOTION_DURATION = {
  instant: 0,
  frame: 33,
  press: 80,
  'cloud-morph': 120,
  snappy: 140,
  pop: 220,
  'ray-retract': 233,
  'cloud-hold': 267,
  panel: 280,
  'burst-hold': 333,
  tail: 333,
  impact: 420,
  feedback: 560,
  tear: 633,
  loop: 900,
  'result-burst': 933,
  'hero-burst': 1333,
  ambient: 1350,
} as const

export const AC_MOTION_EASING = {
  snappy: 'cubic-bezier(0.2, 0.9, 0.3, 1)',
  overshoot: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  exit: 'cubic-bezier(0.4, 0, 1, 1)',
  coast: 'cubic-bezier(0.16, 1, 0.3, 1)',
  gravity: 'cubic-bezier(0.55, 0, 1, 0.45)',
  anticipate: 'cubic-bezier(0.36, 0, 0.66, -0.56)',
  stepped: 'steps(4, end)',
  'stepped-retract': 'steps(6, end)',
} as const

export type AcMotionDurationKey = keyof typeof AC_MOTION_DURATION
export type AcMotionEasingKey = keyof typeof AC_MOTION_EASING
export type AcMotionPreset = AcMotionDurationKey

/**
 * 7-state lifecycle (5 core stages + 2 terminals) per ADR-0007.
 */
export type AcMotionPhase =
  'idle' | 'active' | 'impact' | 'hold' | 'dissipate' | 'settled' | 'dismissed'

export type AcMotionSubStage =
  'idle' | 'flash' | 'peak' | 'rays-out' | 'cloud-hold' | 'morph' | 'tail' | 'done'

export type AcMotionTier = 'micro' | 'feedback' | 'result' | 'hero' | 'tear'

export interface AcMotionPhaseTimings {
  /** 0 when impactFrame is disabled; 33-50ms when active (1 frame @ 30fps). */
  impactFrameMs: number
  /** Peak starburst hold start offset from t=0. */
  holdAtMs: number
  /** Offset when starburst begins retracting. */
  raysOutAtMs: number
  /** Offset when rays finish retracting and clouds hold solo. */
  raysEndMs: number
  /** Offset when cloud crossfade morph begins. */
  cloudMorphAtMs: number
  /** Duration of the solid -> overlapping-rings crossfade. */
  cloudMorphMs: number
  /** Offset when SFX two-stage fade and final tail begin. */
  tailAtMs: number
  /** Total timeline length (returns to settled/dismissed). */
  endAtMs: number
}

/**
 * Frame-accurate 30fps-calibrated monotonic timelines (MOTION-AND-STATES.md §3).
 */
export const AC_MOTION_TIMELINES: Record<AcMotionTier, AcMotionPhaseTimings> = {
  micro: {
    impactFrameMs: 0,
    holdAtMs: 0,
    raysOutAtMs: 80,
    raysEndMs: 140,
    cloudMorphAtMs: 140,
    cloudMorphMs: 0,
    tailAtMs: 140,
    endAtMs: 140,
  },
  feedback: {
    impactFrameMs: 0,
    holdAtMs: 0,
    raysOutAtMs: 160,
    raysEndMs: 260,
    cloudMorphAtMs: 320,
    cloudMorphMs: 100,
    tailAtMs: 420,
    endAtMs: 560,
  },
  result: {
    impactFrameMs: 0,
    holdAtMs: 0,
    raysOutAtMs: 400,
    raysEndMs: 633,
    cloudMorphAtMs: 633,
    cloudMorphMs: 100,
    tailAtMs: 733,
    endAtMs: 933,
  },
  tear: {
    impactFrameMs: 0,
    holdAtMs: 0,
    raysOutAtMs: 167,
    raysEndMs: 300,
    cloudMorphAtMs: 300,
    cloudMorphMs: 100,
    tailAtMs: 400,
    endAtMs: 633,
  },
  hero: {
    impactFrameMs: 33,
    holdAtMs: 33,
    raysOutAtMs: 367,
    raysEndMs: 600,
    cloudMorphAtMs: 867,
    cloudMorphMs: 133,
    tailAtMs: 1000,
    endAtMs: 1333,
  },
}

export function resolveMotionStateAt(
  elapsedMs: number,
  timings: AcMotionPhaseTimings,
  options: { destructive?: boolean; flashEnabled?: boolean } = {},
): { phase: AcMotionPhase; subStage: AcMotionSubStage } {
  const t = Math.max(0, elapsedMs)
  const flashMs = options.flashEnabled ? Math.min(50, Math.max(0, timings.impactFrameMs)) : 0

  if (t >= timings.endAtMs) {
    return { phase: options.destructive ? 'dismissed' : 'settled', subStage: 'done' }
  }
  if (flashMs > 0 && t < flashMs) {
    return { phase: 'impact', subStage: 'flash' }
  }
  if (t < timings.raysOutAtMs) {
    return { phase: 'hold', subStage: 'peak' }
  }
  if (t < timings.raysEndMs) {
    return { phase: 'hold', subStage: 'rays-out' }
  }
  if (t < timings.cloudMorphAtMs) {
    return { phase: 'dissipate', subStage: 'cloud-hold' }
  }
  if (t < timings.cloudMorphAtMs + timings.cloudMorphMs) {
    return { phase: 'dissipate', subStage: 'morph' }
  }
  return { phase: 'dissipate', subStage: 'tail' }
}

/**
 * SSR-safe global WCAG 2.3.1 (< 3Hz) cooldown guard keyed by Document.
 * Prevents cross-request leakage on SSR and isolates iframe/test documents.
 */
const flashRegistry = new WeakMap<Document, number[]>()

export interface ImpactFlashGuardOptions {
  userInitiated: boolean
  repeat?: boolean
  /** Callers may lengthen cooldown; values below 500ms are clamped upward. */
  minCooldownMs?: number
  nowMs?: number
}

export const AC_IMPACT_FLASH_HARD_FLOOR_MS = 500
export const AC_IMPACT_FLASH_DEFAULT_COOLDOWN_MS = 1000

export function tryAcquireImpactFlash(
  doc: Document | undefined,
  opts: ImpactFlashGuardOptions,
): boolean {
  if (!doc || !opts.userInitiated || opts.repeat) return false
  const minCooldown = Math.max(
    AC_IMPACT_FLASH_HARD_FLOOR_MS,
    opts.minCooldownMs ?? AC_IMPACT_FLASH_DEFAULT_COOLDOWN_MS,
  )
  const now = opts.nowMs ?? Date.now()
  const history = (flashRegistry.get(doc) ?? []).filter((ts) => now - ts < minCooldown)
  const last = history.at(-1)
  if (last !== undefined && now - last < minCooldown) {
    flashRegistry.set(doc, history)
    return false
  }
  if (history.length >= 2) {
    flashRegistry.set(doc, history)
    return false
  }
  history.push(now)
  flashRegistry.set(doc, history)
  return true
}

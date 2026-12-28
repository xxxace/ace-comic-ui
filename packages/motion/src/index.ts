/**
 * Comic motion preset tokens synced with @ace-comic/tokens (DESIGN.md §7).
 * All transitions must remain interruptible and respect prefers-reduced-motion.
 */
export const AC_MOTION_DURATION = {
  instant: 0,
  press: 80,
  snappy: 140,
  pop: 220,
  panel: 280,
  impact: 420,
} as const

export const AC_MOTION_EASING = {
  snappy: 'cubic-bezier(0.2, 0.9, 0.3, 1)',
  overshoot: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  exit: 'cubic-bezier(0.4, 0, 1, 1)',
  stepped: 'steps(4, end)',
} as const

export type AcMotionDurationKey = keyof typeof AC_MOTION_DURATION
export type AcMotionEasingKey = keyof typeof AC_MOTION_EASING
export type AcMotionPreset = AcMotionDurationKey

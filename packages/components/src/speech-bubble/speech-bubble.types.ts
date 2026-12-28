import type { PtAttrs } from '../_internal/pt'

export type AcSpeechBubbleVariant = 'speech' | 'thought' | 'shout' | 'whisper' | 'narration'
export type AcSpeechBubbleTone = 'default' | 'primary' | 'secondary' | 'impact' | 'ink'
export type AcSpeechBubbleTail =
  | 'none'
  | 'bottom-start'
  | 'bottom-end'
  | 'top-start'
  | 'top-end'
  | 'start'
  | 'end'
export type AcSpeechBubbleShadow = 'none' | 'sm' | 'md' | 'accent'
export type AcSpeechBubbleSlotKey = 'root' | 'speaker' | 'body' | 'tail'

export interface AcSpeechBubbleProps {
  /** Bubble visual style. */
  variant?: AcSpeechBubbleVariant
  /** Color tone (all tones maintain WCAG AA/AAA text contrast). */
  tone?: AcSpeechBubbleTone
  /** Logical tail placement (auto-mirrors in RTL). */
  tail?: AcSpeechBubbleTail
  /** Hard offset shadow style. */
  shadow?: AcSpeechBubbleShadow
  /** Optional speaker label displayed above bubble content. */
  speaker?: string
  /** Semantic tag for the bubble wrapper. */
  as?: 'div' | 'blockquote' | 'aside'
  /** PassThrough attrs merged safely onto internal semantic slots. */
  pt?: Partial<Record<AcSpeechBubbleSlotKey, PtAttrs>>
}

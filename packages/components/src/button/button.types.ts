import type { PtAttrs } from '../_internal/pt'

export type AcButtonVariant =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'impact'
  | 'danger'
  | 'ghost'
  | 'link'

export type AcButtonSize = 'sm' | 'md' | 'lg'
export type AcButtonShape = 'pill' | 'rounded' | 'square'
export type AcButtonShadow = 'none' | 'ink' | 'accent'
export type AcButtonNativeType = 'button' | 'submit' | 'reset'
export type AcButtonSlotKey = 'root' | 'content' | 'spinner' | 'leading' | 'trailing'

export interface AcButtonProps {
  /** Visual variant. */
  variant?: AcButtonVariant
  /** Control height & spacing scale. */
  size?: AcButtonSize
  /** Corner geometry; defaults to comic capsule `pill`. */
  shape?: AcButtonShape
  /** Hard offset shadow style. Defaults to `ink` for solid variants and `none` for `ghost`/`link`. */
  shadow?: AcButtonShadow
  /** Native button type attribute. */
  type?: AcButtonNativeType
  /** Disables interaction and sets native `disabled`. */
  disabled?: boolean
  /** Displays inline loading spinner and sets `aria-busy="true"`. */
  loading?: boolean
  /** Stretches button to full container width. */
  block?: boolean
  /** Formats button as a square/circle icon action (requires `aria-label` or `aria-labelledby`). */
  iconOnly?: boolean
  /** Plays a crisp self-contained one-shot comic starburst on click (respects reduced motion). */
  burst?: boolean
  /** PassThrough attrs merged safely onto internal semantic slots. */
  pt?: Partial<Record<AcButtonSlotKey, PtAttrs>>
}

export interface AcButtonExpose {
  /** Focuses the underlying native `<button>` element. */
  focus: () => void
  /** Blurs the underlying native `<button>` element. */
  blur: () => void
}

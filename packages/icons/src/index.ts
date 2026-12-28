import { defineComponent, h } from 'vue'
import { useNamespace } from '@ace-comic/hooks'

export interface AcIconProps {
  size?: string | number
  label?: string
}

/**
 * Lightweight icon wrapper (never uses v-html; accepts SVG nodes via default slot).
 */
export const AcIcon = defineComponent({
  name: 'AcIcon',
  props: {
    size: {
      type: [String, Number],
      default: undefined,
    },
    label: {
      type: String,
      default: undefined,
    },
  },
  setup(props, { slots }) {
    const ns = useNamespace('icon')

    return () => {
      const sizeValue =
        props.size === undefined
          ? undefined
          : typeof props.size === 'number'
            ? `${props.size}px`
            : props.size

      return h(
        'span',
        {
          class: ns.b(),
          style: sizeValue ? { '--ac-icon-size': sizeValue } : undefined,
          role: props.label ? 'img' : undefined,
          'aria-label': props.label,
          'aria-hidden': props.label ? undefined : 'true',
        },
        slots.default?.(),
      )
    }
  },
})

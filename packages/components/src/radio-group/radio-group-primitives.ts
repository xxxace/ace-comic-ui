import { defineComponent, h, useId } from 'vue'
import { useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import { RekaRadioGroupIndicator, RekaRadioGroupItem } from '../_internal/reka'

export const AcRadioGroupItem = defineComponent({
  name: 'AcRadioGroupItem',
  inheritAttrs: false,
  props: {
    value: {
      type: String,
      required: true,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    label: {
      type: String,
      default: undefined,
    },
  },
  setup(props, { attrs, slots }) {
    const ns = useNamespace('radio-group')
    const itemId = useId()

    return () =>
      h('span', { class: ns.e('option') }, [
        h(
          RekaRadioGroupItem,
          mergePtAttrs(
            {
              class: ns.e('item'),
              id: itemId,
              value: props.value,
              disabled: props.disabled || undefined,
            },
            attrs,
          ),
          {
            default: () => h(RekaRadioGroupIndicator, { class: ns.e('indicator') }),
          },
        ),
        props.label || slots.default
          ? h('label', { class: ns.e('label'), for: itemId }, slots.default?.() ?? props.label)
          : null,
      ])
  },
})

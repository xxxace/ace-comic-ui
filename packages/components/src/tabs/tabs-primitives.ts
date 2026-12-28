import { defineComponent, h } from 'vue'
import { useNamespace } from '@ace-comic/hooks'
import { mergePtAttrs } from '../_internal/pt'
import { RekaTabsContent, RekaTabsList, RekaTabsTrigger } from '../_internal/reka'

export const AcTabsList = defineComponent({
  name: 'AcTabsList',
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const ns = useNamespace('tabs')
    return () => h(RekaTabsList, mergePtAttrs({ class: ns.e('list') }, attrs), slots)
  },
})

export const AcTabsTrigger = defineComponent({
  name: 'AcTabsTrigger',
  inheritAttrs: false,
  props: {
    value: { type: String, required: true },
    disabled: { type: Boolean, default: false },
  },
  setup(props, { attrs, slots }) {
    const ns = useNamespace('tabs')
    return () =>
      h(
        RekaTabsTrigger,
        {
          ...mergePtAttrs({ class: ns.e('trigger') }, attrs),
          value: props.value,
          disabled: props.disabled,
        },
        slots,
      )
  },
})

export const AcTabsContent = defineComponent({
  name: 'AcTabsContent',
  inheritAttrs: false,
  props: { value: { type: String, required: true } },
  setup(props, { attrs, slots }) {
    const ns = useNamespace('tabs')
    return () =>
      h(
        RekaTabsContent,
        {
          ...mergePtAttrs({ class: ns.e('content') }, attrs),
          value: props.value,
        },
        slots,
      )
  },
})

import { defineComponent, h, type PropType } from 'vue'
import { useNamespace, useZIndex } from '@ace-comic/hooks'
import { useAcPortalAttrs, useAcTeleportTo } from '../_internal/portal'
import { mergePtAttrs } from '../_internal/pt'
import {
  RekaPopoverArrow,
  RekaPopoverClose,
  RekaPopoverContent,
  RekaPopoverPortal,
  RekaPopoverRoot,
  RekaPopoverTrigger,
} from '../_internal/reka'
import type { AcPopoverAlign, AcPopoverSide } from './popover.types'

export const AcPopoverRoot = defineComponent({
  name: 'AcPopoverRoot',
  inheritAttrs: false,
  props: {
    open: {
      type: Boolean,
      default: undefined,
    },
    defaultOpen: {
      type: Boolean,
      default: undefined,
    },
  },
  emits: ['update:open'],
  setup(props, { attrs, emit, slots }) {
    return () =>
      h(
        RekaPopoverRoot,
        {
          open: props.open,
          defaultOpen: props.defaultOpen,
          'onUpdate:open': (next: boolean) => emit('update:open', next),
          ...attrs,
        },
        slots,
      )
  },
})

export const AcPopoverTrigger = defineComponent({
  name: 'AcPopoverTrigger',
  inheritAttrs: false,
  props: {
    asChild: {
      type: Boolean,
      default: true,
    },
  },
  setup(props, { attrs, slots }) {
    return () => h(RekaPopoverTrigger, { asChild: props.asChild, ...attrs }, slots)
  },
})

export const AcPopoverClose = defineComponent({
  name: 'AcPopoverClose',
  inheritAttrs: false,
  props: {
    asChild: {
      type: Boolean,
      default: true,
    },
  },
  setup(props, { attrs, slots }) {
    return () => h(RekaPopoverClose, { asChild: props.asChild, ...attrs }, slots)
  },
})

export const AcPopoverArrow = defineComponent({
  name: 'AcPopoverArrow',
  inheritAttrs: false,
  setup(_, { attrs }) {
    const ns = useNamespace('popover')
    return () => h(RekaPopoverArrow, mergePtAttrs({ class: ns.e('arrow'), width: 12, height: 7 }, attrs))
  },
})

export const AcPopoverContent = defineComponent({
  name: 'AcPopoverContent',
  inheritAttrs: false,
  props: {
    side: {
      type: String as PropType<AcPopoverSide>,
      default: 'bottom',
    },
    align: {
      type: String as PropType<AcPopoverAlign>,
      default: 'center',
    },
    sideOffset: {
      type: Number,
      default: 8,
    },
    teleportTo: {
      type: [String, Object] as PropType<string | HTMLElement | undefined>,
      default: undefined,
    },
  },
  setup(props, { attrs, slots }) {
    const ns = useNamespace('popover')
    const portalAttrs = useAcPortalAttrs()
    const target = useAcTeleportTo(() => props.teleportTo)
    const zIndex = useZIndex('popover')

    return () =>
      h(
        RekaPopoverPortal,
        { to: target.value },
        {
          default: () =>
            h(
              RekaPopoverContent,
              mergePtAttrs(
                {
                  class: ns.e('content'),
                  side: props.side,
                  align: props.align,
                  sideOffset: props.sideOffset,
                  style: { zIndex: zIndex.value },
                  ...portalAttrs.value,
                },
                attrs,
              ),
              slots,
            ),
        },
      )
  },
})

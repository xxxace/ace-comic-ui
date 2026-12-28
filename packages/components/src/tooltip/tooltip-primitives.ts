import { defineComponent, h, type PropType } from 'vue'
import { useNamespace, useZIndex } from '@ace-comic/hooks'
import { useAcPortalAttrs, useAcTeleportTo } from '../_internal/portal'
import { mergePtAttrs } from '../_internal/pt'
import {
  RekaTooltipArrow,
  RekaTooltipContent,
  RekaTooltipPortal,
  RekaTooltipProvider,
  RekaTooltipRoot,
  RekaTooltipTrigger,
} from '../_internal/reka'
import type { AcTooltipSide, AcTooltipTone } from './tooltip.types'

export const AcTooltipProvider = defineComponent({
  name: 'AcTooltipProvider',
  inheritAttrs: false,
  props: {
    delayDuration: {
      type: Number,
      default: 200,
    },
  },
  setup(props, { attrs, slots }) {
    return () =>
      h(RekaTooltipProvider, { delayDuration: props.delayDuration, ...attrs }, slots)
  },
})

export const AcTooltipRoot = defineComponent({
  name: 'AcTooltipRoot',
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
    disabled: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['update:open'],
  setup(props, { attrs, emit, slots }) {
    return () =>
      h(
        RekaTooltipRoot,
        {
          open: props.open,
          defaultOpen: props.defaultOpen,
          disabled: props.disabled,
          'onUpdate:open': (next: boolean) => emit('update:open', next),
          ...attrs,
        },
        slots,
      )
  },
})

export const AcTooltipTrigger = defineComponent({
  name: 'AcTooltipTrigger',
  inheritAttrs: false,
  props: {
    asChild: {
      type: Boolean,
      default: true,
    },
  },
  setup(props, { attrs, slots }) {
    return () => h(RekaTooltipTrigger, { asChild: props.asChild, ...attrs }, slots)
  },
})

export const AcTooltipArrow = defineComponent({
  name: 'AcTooltipArrow',
  inheritAttrs: false,
  setup(_, { attrs }) {
    const ns = useNamespace('tooltip')
    return () => h(RekaTooltipArrow, mergePtAttrs({ class: ns.e('arrow'), width: 10, height: 6 }, attrs))
  },
})

export const AcTooltipContent = defineComponent({
  name: 'AcTooltipContent',
  inheritAttrs: false,
  props: {
    side: {
      type: String as PropType<AcTooltipSide>,
      default: 'top',
    },
    sideOffset: {
      type: Number,
      default: 6,
    },
    tone: {
      type: String as PropType<AcTooltipTone>,
      default: 'ink',
    },
    teleportTo: {
      type: [String, Object] as PropType<string | HTMLElement | undefined>,
      default: undefined,
    },
  },
  setup(props, { attrs, slots }) {
    const ns = useNamespace('tooltip')
    const portalAttrs = useAcPortalAttrs()
    const target = useAcTeleportTo(() => props.teleportTo)
    const zIndex = useZIndex('tooltip')

    return () =>
      h(
        RekaTooltipPortal,
        { to: target.value },
        {
          default: () =>
            h(
              RekaTooltipContent,
              mergePtAttrs(
                {
                  class: [ns.e('content'), ns.e(`content--${props.tone}`)],
                  side: props.side,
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

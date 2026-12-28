import { defineComponent, h, type PropType } from 'vue'
import { useLocale, useNamespace, useZIndex } from '@ace-comic/hooks'
import { useAcPortalAttrs, useAcTeleportTo } from '../_internal/portal'
import { mergePtAttrs, type PtAttrs } from '../_internal/pt'
import {
  RekaDialogClose,
  RekaDialogContent,
  RekaDialogDescription,
  RekaDialogOverlay,
  RekaDialogPortal,
  RekaDialogRoot,
  RekaDialogTitle,
  RekaDialogTrigger,
} from '../_internal/reka'
import type { AcDialogContentProps, AcDialogSize, AcDialogVariant } from './dialog.types'

export const AcDialogRoot = defineComponent({
  name: 'AcDialogRoot',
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
    modal: {
      type: Boolean,
      default: true,
    },
  },
  emits: ['update:open'],
  setup(props, { attrs, emit, slots }) {
    return () =>
      h(
        RekaDialogRoot,
        {
          open: props.open,
          defaultOpen: props.defaultOpen,
          modal: props.modal,
          'onUpdate:open': (value: boolean) => emit('update:open', value),
          ...attrs,
        },
        slots,
      )
  },
})

export const AcDialogTrigger = defineComponent({
  name: 'AcDialogTrigger',
  inheritAttrs: false,
  props: {
    asChild: {
      type: Boolean,
      default: false,
    },
  },
  setup(props, { attrs, slots }) {
    return () => h(RekaDialogTrigger, { asChild: props.asChild, ...attrs }, slots)
  },
})

export const AcDialogPortal = defineComponent({
  name: 'AcDialogPortal',
  inheritAttrs: false,
  props: {
    to: {
      type: [String, Object] as PropType<string | HTMLElement | undefined>,
      default: undefined,
    },
  },
  setup(props, { attrs, slots }) {
    const target = useAcTeleportTo(() => props.to)
    return () => h(RekaDialogPortal, { to: target.value, ...attrs }, slots)
  },
})

export const AcDialogOverlay = defineComponent({
  name: 'AcDialogOverlay',
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const ns = useNamespace('dialog')
    const portalAttrs = useAcPortalAttrs()
    const zIndex = useZIndex('overlay')
    return () =>
      h(
        RekaDialogOverlay,
        mergePtAttrs(
          {
            class: ns.e('overlay'),
            style: { zIndex: zIndex.value },
            ...portalAttrs.value,
          },
          attrs,
        ),
        slots,
      )
  },
})

export const AcDialogClose = defineComponent({
  name: 'AcDialogClose',
  inheritAttrs: false,
  props: {
    asChild: {
      type: Boolean,
      default: false,
    },
  },
  setup(props, { attrs, slots }) {
    const ns = useNamespace('dialog')
    const locale = useLocale()
    return () => {
      if (props.asChild) {
        return h(RekaDialogClose, { asChild: true, ...attrs }, slots)
      }
      return h(
        RekaDialogClose,
        mergePtAttrs(
          {
            class: ns.e('close'),
            type: 'button',
            'aria-label': locale.value.dialogClose,
          },
          attrs,
        ),
        {
          default: () => slots.default?.() ?? '×',
        },
      )
    }
  },
})

export const AcDialogContent = defineComponent({
  name: 'AcDialogContent',
  inheritAttrs: false,
  props: {
    variant: {
      type: String as PropType<AcDialogVariant>,
      default: 'default',
    },
    size: {
      type: String as PropType<AcDialogSize>,
      default: 'md',
    },
    showClose: {
      type: Boolean,
      default: false,
    },
    closeLabel: {
      type: String,
      default: undefined,
    },
    teleportTo: {
      type: [String, Object] as PropType<string | HTMLElement | undefined>,
      default: undefined,
    },
    pt: {
      type: Object as PropType<AcDialogContentProps['pt']>,
      default: undefined,
    },
  },
  setup(props, { attrs, slots }) {
    const ns = useNamespace('dialog')
    const portalAttrs = useAcPortalAttrs()
    const target = useAcTeleportTo(() => props.teleportTo)
    const overlayZ = useZIndex('overlay')
    const modalZ = useZIndex('modal')
    const locale = useLocale()

    return () =>
      h(
        RekaDialogPortal,
        { to: target.value },
        {
          default: () => [
            h(
              RekaDialogOverlay,
              mergePtAttrs(
                {
                  class: ns.e('overlay'),
                  style: { zIndex: overlayZ.value },
                  ...portalAttrs.value,
                },
                props.pt?.overlay,
              ),
            ),
            h(
              RekaDialogContent,
              mergePtAttrs(
                {
                  class: [
                    ns.e('content'),
                    ns.e(`content--${props.variant}`),
                    ns.e(`content--${props.size}`),
                  ],
                  style: { zIndex: modalZ.value },
                  'data-variant': props.variant,
                  ...portalAttrs.value,
                },
                props.pt?.content,
                attrs,
              ),
              {
                default: () => [
                  slots.default?.(),
                  props.showClose
                    ? h(
                        RekaDialogClose,
                        mergePtAttrs(
                          {
                            class: ns.e('close'),
                            type: 'button',
                            'aria-label': props.closeLabel ?? locale.value.dialogClose,
                          },
                          props.pt?.close,
                        ),
                        { default: () => '×' },
                      )
                    : null,
                ],
              },
            ),
          ],
        },
      )
  },
})

export const AcDialogHeader = defineComponent({
  name: 'AcDialogHeader',
  inheritAttrs: false,
  props: {
    pt: {
      type: Object as PropType<PtAttrs>,
      default: undefined,
    },
  },
  setup(props, { attrs, slots }) {
    const ns = useNamespace('dialog')
    return () => h('div', mergePtAttrs({ class: ns.e('header') }, props.pt, attrs), slots.default?.())
  },
})

export const AcDialogTitle = defineComponent({
  name: 'AcDialogTitle',
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const ns = useNamespace('dialog')
    return () => h(RekaDialogTitle, mergePtAttrs({ class: ns.e('title') }, attrs), slots)
  },
})

export const AcDialogDescription = defineComponent({
  name: 'AcDialogDescription',
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const ns = useNamespace('dialog')
    return () => h(RekaDialogDescription, mergePtAttrs({ class: ns.e('description') }, attrs), slots)
  },
})

export const AcDialogBody = defineComponent({
  name: 'AcDialogBody',
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const ns = useNamespace('dialog')
    return () => h('div', mergePtAttrs({ class: ns.e('body') }, attrs), slots.default?.())
  },
})

export const AcDialogFooter = defineComponent({
  name: 'AcDialogFooter',
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const ns = useNamespace('dialog')
    return () => h('div', mergePtAttrs({ class: ns.e('footer') }, attrs), slots.default?.())
  },
})

export interface AceComicResolverOptions {
  /** Automatically import component CSS side effects (default: true). */
  importStyle?: boolean
}

export interface ComponentResolveResult {
  name: string
  from: string
  sideEffects?: string | string[]
}

const KNOWN_COMPONENTS: Record<string, string> = {
  AcAccordion: 'accordion',
  AcAlert: 'alert',
  AcAlertDialog: 'alert-dialog',
  AcAvatar: 'avatar',
  AcBadge: 'badge',
  AcBreadcrumb: 'breadcrumb',
  AcButton: 'button',
  AcCard: 'card',
  AcCheckbox: 'checkbox',
  AcCombobox: 'combobox',
  AcComicGrid: 'comic-grid',
  AcCommand: 'command',
  AcConfigProvider: 'config-provider',
  AcCountdown: 'countdown',
  AcDialog: 'dialog',
  AcDialogRoot: 'dialog',
  AcDialogTrigger: 'dialog',
  AcDialogPortal: 'dialog',
  AcDialogOverlay: 'dialog',
  AcDialogContent: 'dialog',
  AcDialogHeader: 'dialog',
  AcDialogTitle: 'dialog',
  AcDialogDescription: 'dialog',
  AcDialogBody: 'dialog',
  AcDialogFooter: 'dialog',
  AcDialogClose: 'dialog',
  AcDivider: 'divider',
  AcDrawer: 'drawer',
  AcDropdownMenu: 'dropdown-menu',
  AcEmpty: 'empty',
  AcField: 'field',
  AcForm: 'form',
  AcHalftone: 'halftone',
  AcImage: 'image',
  AcImpactBurst: 'impact-burst',
  AcInput: 'input',
  AcKeypad: 'keypad',
  AcKnob: 'knob',
  AcLightbox: 'lightbox',
  AcLikeButton: 'like-button',
  AcList: 'list',
  AcNumberInput: 'number-input',
  AcOnomatopoeia: 'onomatopoeia',
  AcPagination: 'pagination',
  AcPanel: 'panel',
  AcPinInput: 'pin-input',
  AcPopover: 'popover',
  AcPopoverRoot: 'popover',
  AcPopoverTrigger: 'popover',
  AcPopoverContent: 'popover',
  AcPopoverArrow: 'popover',
  AcPopoverClose: 'popover',
  AcProgress: 'progress',
  AcRadioGroup: 'radio-group',
  AcRadioGroupItem: 'radio-group',
  AcRating: 'rating',
  AcResult: 'result',
  AcSegmented: 'segmented',
  AcSelect: 'select',
  AcSkeleton: 'skeleton',
  AcSlideConfirm: 'slide-confirm',
  AcSlider: 'slider',
  AcSpeechBubble: 'speech-bubble',
  AcSpeedLines: 'speed-lines',
  AcSpinner: 'spinner',
  AcSteps: 'steps',
  AcSticker: 'sticker',
  AcStrip: 'strip',
  AcSwitch: 'switch',
  AcTable: 'table',
  AcTabs: 'tabs',
  AcTabsList: 'tabs',
  AcTabsTrigger: 'tabs',
  AcTabsContent: 'tabs',
  AcTag: 'tag',
  AcTextarea: 'textarea',
  AcToast: 'toast',
  AcToaster: 'toast',
  AcTooltip: 'tooltip',
  AcTooltipProvider: 'tooltip',
  AcTooltipRoot: 'tooltip',
  AcTooltipTrigger: 'tooltip',
  AcTooltipContent: 'tooltip',
  AcTooltipArrow: 'tooltip',
  AcUpload: 'upload',
  AcVoicePulse: 'voice-pulse',
}

/**
 * unplugin-vue-components compatible resolver for @ace-comic/ui.
 */
export function AceComicResolver(options: AceComicResolverOptions = {}) {
  const { importStyle = true } = options
  return {
    type: 'component' as const,
    resolve(name: string): ComponentResolveResult | undefined {
      const slug = KNOWN_COMPONENTS[name]
      if (!slug) return undefined
      return {
        name,
        from: '@ace-comic/ui',
        sideEffects: importStyle ? `@ace-comic/ui/${slug}/style.css` : undefined,
      }
    },
  }
}

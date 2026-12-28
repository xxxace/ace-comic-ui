import AcToast from './toast.vue'
import { createComicFeedback, useAcToast } from './toast-bus'
import { AC_TOAST_KEY } from './toast.types'

const AcToaster = AcToast

export { AcToast, AcToaster, AC_TOAST_KEY, createComicFeedback, useAcToast }
export type {
  AcToastBus,
  AcToastItem,
  AcToastOptions,
  AcToastProps,
  AcToastTone,
} from './toast.types'

import { createContext, useContext } from 'actview'
import type { ComputedRef, Ref } from 'actview'
import type { ToastObject } from './createToastManager'
import type { ToastStore } from './useToastStore'
import type { SwipeDirection } from './utils'

export interface ToastStackEntry {
  /** Order of the toast; higher is newer. */
  seq: number
  /** Measured natural height in pixels. */
  height: number
  open: boolean
}

export interface ToastStackState {
  /** Position among open toasts, newest first. Closing toasts keep their position in the whole list. */
  index: number
  /** Sum of the heights of the newer open toasts. */
  offsetY: number
  /** Whether the toast is beyond the `limit` of the provider. */
  limited: boolean
}

export interface ToastProviderContextValue {
  label: ComputedRef<string>
  duration: ComputedRef<number>
  disableSwipe: ComputedRef<boolean>
  swipeDirection: ComputedRef<SwipeDirection>
  swipeThreshold: ComputedRef<number>
  disableHoverPause: ComputedRef<boolean>
  disableWindowBlurPause: ComputedRef<boolean>
  toastCount: Ref<number>
  viewport: Ref<HTMLElement | undefined>
  onViewportChange: (viewport: HTMLElement | undefined) => void
  onToastAdd: () => void
  onToastRemove: () => void
  isFocusedToastEscapeKeyDownRef: Ref<boolean>
  isClosePausedRef: Ref<boolean>
  toastStore: ToastStore
  hovering: Ref<boolean>
  focused: Ref<boolean>
  expanded: ComputedRef<boolean>
  frontmostHeight: ComputedRef<number | undefined>
  closingCount: ComputedRef<number>
  registerToast: (entry: ToastStackEntry) => () => void
  reopenToast: (entry: ToastStackEntry) => void
  getToastStack: (entry: ToastStackEntry) => ToastStackState
}

export const ToastProviderContext =
  createContext<ToastProviderContextValue | null>(null)

/** @internal */
export function useToastProviderContext(
  name = 'ToastProvider',
): ToastProviderContextValue {
  const context = useContext(ToastProviderContext)
  if (!context) {
    throw new Error(`[reka-ui] ${name} must be used inside ToastProvider.`)
  }
  return context
}

/** Public alias matching the upstream export name. */
export const injectToastProviderContext = useToastProviderContext

export interface ToastRootContextValue {
  onClose: (event?: Event) => void
  toast: Ref<ToastObject | undefined>
}

export const ToastRootContext = createContext<ToastRootContextValue | null>(
  null,
)

/** @internal */
export function useToastRootContext(
  name = 'Toast',
  required = false,
): ToastRootContextValue | null {
  const context = useContext(ToastRootContext)
  if (!context && required) {
    throw new Error(`[reka-ui] ${name} must be used inside ToastRoot.`)
  }
  return context
}

export const ToastPositionerContext = createContext<object | null>(null)

/** @internal */
export function useToastPositionerContext(): object | null {
  return useContext(ToastPositionerContext)
}

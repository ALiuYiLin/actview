import type { Ref } from 'actview'
import type { ToastManager, ToastObject } from './createToastManager'
import { injectToastProviderContext } from './context'

export interface UseToastManagerReturn<
  Data extends object = any,
> extends ToastManager<Data> {
  /** The toasts of the nearest `ToastProvider`, newest first. */
  toasts: Readonly<Ref<ToastObject<Data>[]>>
}

/**
 * Returns the toasts of the nearest `ToastProvider` and methods to manage them.
 * Must be called during a component's setup.
 */
export function useToastManager<
  Data extends object = any,
>(): UseToastManagerReturn<Data> {
  const { toastStore } = injectToastProviderContext('useToastManager')

  return {
    toasts: toastStore.toasts as unknown as Readonly<Ref<ToastObject<Data>[]>>,
    add: toastStore.add,
    close: toastStore.close,
    update: toastStore.update,
    promise: toastStore.promise,
  }
}

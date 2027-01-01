import {
  createContext,
  defineComponent,
  nextTick,
  ref,
  useContext,
} from 'actview'
import { DialogContent } from '../Dialog'
import type { DialogContentProps } from '../Dialog'

export interface AlertDialogContentContextValue {
  cancelElement: { value: HTMLElement | null }
  setCancelElement: (element: HTMLElement | null) => void
}

export const AlertDialogContentContext =
  createContext<AlertDialogContentContextValue | null>(null)

export function useAlertDialogContentContext(
  name = 'AlertDialogContent',
): AlertDialogContentContextValue {
  const context = useContext(AlertDialogContentContext)
  if (!context) {
    throw new Error(
      `[reka-ui] ${name} must be used inside AlertDialogContent.`,
    )
  }
  return context
}

export interface AlertDialogContentProps extends DialogContentProps {}

export const AlertDialogContent = defineComponent(function AlertDialogContent(
  props: AlertDialogContentProps,
) {
  const cancelElement = ref<HTMLElement | null>(null)
  const context: AlertDialogContentContextValue = {
    cancelElement,
    setCancelElement: (element) => {
      if (element) {
        cancelElement.value = element
        return
      }
      // A cancel replacement that is still connected keeps its registration;
      // only the last unmounted cancel releases it.
      if (cancelElement.value?.isConnected) return
      cancelElement.value = null
    },
  }

  return () => {
    const {
      onPointerDownOutside,
      onInteractOutside,
      onOpenAutoFocus,
      ...rest
    } = props
    return (
      <AlertDialogContentContext.Provider value={context}>
        <DialogContent
          {...rest}
          role="alertdialog"
          onPointerDownOutside={(event) => {
            onPointerDownOutside?.(event)
            event.preventDefault()
          }}
          onInteractOutside={(event) => {
            onInteractOutside?.(event)
            event.preventDefault()
          }}
          onOpenAutoFocus={(event) => {
            onOpenAutoFocus?.(event)
            if (event.defaultPrevented) return
            event.preventDefault()
            nextTick(() => {
              cancelElement.value?.focus({ preventScroll: true })
            })
          }}
        />
      </AlertDialogContentContext.Provider>
    )
  }
}, 'AlertDialogContent')

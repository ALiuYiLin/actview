import {
  onUnmounted,
  ref,
  watch,
} from 'actview'
import { DialogClose } from '../Dialog'
import type { DialogCloseProps } from '../Dialog'
import { useAlertDialogContentContext } from './AlertDialogContent'

export interface AlertDialogCancelProps extends DialogCloseProps {}

export function AlertDialogCancel(props: AlertDialogCancelProps) {
  const { elementRef: externalElementRef, ...rest } = props
  const context = useAlertDialogContentContext('AlertDialogCancel')
  const elementRef = ref<HTMLElement | null>(null)
  watch(
    elementRef,
    (element) => {
      context.setCancelElement(element as HTMLElement | null)
    },
    { immediate: true, flush: 'sync' },
  )
  onUnmounted(() => {
    context.setCancelElement(null)
  })
  return (
    <DialogClose
      {...rest}
      elementRef={(element: any) => {
        elementRef.value = element as HTMLElement | null
        if (typeof externalElementRef === 'function') {
          externalElementRef(element)
        } else if (externalElementRef) {
          externalElementRef.value = element
        }
      }}
    />
  )
}

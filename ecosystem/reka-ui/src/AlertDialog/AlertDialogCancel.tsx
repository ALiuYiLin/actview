import {
  defineComponent,
  onUnmounted,
  ref,
  watch,
} from 'actview'
import { DialogClose } from '../Dialog'
import type { DialogCloseProps } from '../Dialog'
import { useAlertDialogContentContext } from './AlertDialogContent'

export interface AlertDialogCancelProps extends DialogCloseProps {}

export const AlertDialogCancel = defineComponent(function AlertDialogCancel(
  props: AlertDialogCancelProps,
) {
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
  return () => {
    const { elementRef: externalElementRef, ...rest } = props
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
}, 'AlertDialogCancel')

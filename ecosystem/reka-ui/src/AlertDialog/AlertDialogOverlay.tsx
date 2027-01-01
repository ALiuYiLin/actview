import { defineComponent } from 'actview'
import { DialogOverlay } from '../Dialog'
import type { DialogOverlayProps } from '../Dialog'

export interface AlertDialogOverlayProps extends DialogOverlayProps {}

export const AlertDialogOverlay = defineComponent(function AlertDialogOverlay(
  props: AlertDialogOverlayProps,
) {
  return () => <DialogOverlay {...props} />
}, 'AlertDialogOverlay')

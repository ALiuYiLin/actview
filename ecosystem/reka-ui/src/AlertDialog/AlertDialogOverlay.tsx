import { DialogOverlay } from '../Dialog'
import type { DialogOverlayProps } from '../Dialog'

export interface AlertDialogOverlayProps extends DialogOverlayProps {}

export function AlertDialogOverlay(props: AlertDialogOverlayProps) {
  return <DialogOverlay {...props} />
}

import { DialogDescription } from '../Dialog'
import type { DialogDescriptionProps } from '../Dialog'

export interface AlertDialogDescriptionProps
  extends DialogDescriptionProps {}

export function AlertDialogDescription(props: AlertDialogDescriptionProps) {
  return <DialogDescription {...props} />
}

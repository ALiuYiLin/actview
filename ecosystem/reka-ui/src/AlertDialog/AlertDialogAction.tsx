import { DialogClose } from '../Dialog'
import type { DialogCloseProps } from '../Dialog'

export interface AlertDialogActionProps extends DialogCloseProps {}

export function AlertDialogAction(props: AlertDialogActionProps) {
  return <DialogClose {...props} />
}

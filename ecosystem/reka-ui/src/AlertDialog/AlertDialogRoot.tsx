import { DialogRoot } from '../Dialog'
import type { DialogRootProps } from '../Dialog'

export interface AlertDialogRootProps extends Omit<DialogRootProps, 'modal'> {}

export function AlertDialogRoot(props: AlertDialogRootProps) {
  return (
    <DialogRoot {...props} modal>
      {props.children}
    </DialogRoot>
  )
}

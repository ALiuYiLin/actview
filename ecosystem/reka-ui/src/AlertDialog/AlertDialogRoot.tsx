import { defineComponent } from 'actview'
import { DialogRoot } from '../Dialog'
import type { DialogRootProps } from '../Dialog'

export interface AlertDialogRootProps extends Omit<DialogRootProps, 'modal'> {}

export const AlertDialogRoot = defineComponent(function AlertDialogRoot(
  props: AlertDialogRootProps,
) {
  return () => (
    <DialogRoot {...props} modal>
      {props.children}
    </DialogRoot>
  )
}, 'AlertDialogRoot')

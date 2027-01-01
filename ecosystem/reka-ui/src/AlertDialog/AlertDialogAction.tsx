import { defineComponent } from 'actview'
import { DialogClose } from '../Dialog'
import type { DialogCloseProps } from '../Dialog'

export interface AlertDialogActionProps extends DialogCloseProps {}

export const AlertDialogAction = defineComponent(function AlertDialogAction(
  props: AlertDialogActionProps,
) {
  return () => <DialogClose {...props} />
}, 'AlertDialogAction')

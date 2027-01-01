import { defineComponent } from 'actview'
import { DialogTitle } from '../Dialog'
import type { DialogTitleProps } from '../Dialog'

export interface AlertDialogTitleProps extends DialogTitleProps {}

export const AlertDialogTitle = defineComponent(function AlertDialogTitle(
  props: AlertDialogTitleProps,
) {
  return () => <DialogTitle {...props} />
}, 'AlertDialogTitle')

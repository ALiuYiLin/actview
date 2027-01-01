import { DialogTitle } from '../Dialog'
import type { DialogTitleProps } from '../Dialog'

export interface AlertDialogTitleProps extends DialogTitleProps {}

export function AlertDialogTitle(props: AlertDialogTitleProps) {
  return <DialogTitle {...props} />
}

import { DialogTrigger } from '../Dialog'
import type { DialogTriggerProps } from '../Dialog'

export interface AlertDialogTriggerProps extends DialogTriggerProps {}

export function AlertDialogTrigger(props: AlertDialogTriggerProps) {
  return <DialogTrigger {...props} />
}

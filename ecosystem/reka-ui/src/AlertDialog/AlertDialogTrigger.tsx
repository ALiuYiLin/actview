import { defineComponent } from 'actview'
import { DialogTrigger } from '../Dialog'
import type { DialogTriggerProps } from '../Dialog'

export interface AlertDialogTriggerProps extends DialogTriggerProps {}

export const AlertDialogTrigger = defineComponent(function AlertDialogTrigger(
  props: AlertDialogTriggerProps,
) {
  return () => <DialogTrigger {...props} />
}, 'AlertDialogTrigger')

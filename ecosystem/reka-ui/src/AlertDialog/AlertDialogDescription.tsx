import { defineComponent } from 'actview'
import { DialogDescription } from '../Dialog'
import type { DialogDescriptionProps } from '../Dialog'

export interface AlertDialogDescriptionProps
  extends DialogDescriptionProps {}

export const AlertDialogDescription =
  defineComponent(function AlertDialogDescription(
    props: AlertDialogDescriptionProps,
  ) {
    return () => <DialogDescription {...props} />
  }, 'AlertDialogDescription')

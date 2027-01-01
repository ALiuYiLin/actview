import { defineComponent } from 'actview'
import { DialogPortal } from '../Dialog'
import type { DialogPortalProps } from '../Dialog'

export interface AlertDialogPortalProps extends DialogPortalProps {}

export const AlertDialogPortal = defineComponent(function AlertDialogPortal(
  props: AlertDialogPortalProps,
) {
  return () => <DialogPortal {...props} />
}, 'AlertDialogPortal')

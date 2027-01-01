import { DialogPortal } from '../Dialog'
import type { DialogPortalProps } from '../Dialog'

export interface AlertDialogPortalProps extends DialogPortalProps {}

export function AlertDialogPortal(props: AlertDialogPortalProps) {
  return <DialogPortal {...props} />
}

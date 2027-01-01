import { AlertDialogOverlay as RekaAlertDialogOverlay } from '@actview/reka-ui/alert-dialog'
import type { AlertDialogOverlayProps } from '@actview/reka-ui/alert-dialog'

export function AlertDialogOverlay(props: AlertDialogOverlayProps) {
  const { class: className, ...rest } = props
  return (
    <RekaAlertDialogOverlay
      {...rest}
      data-slot="alert-dialog-overlay"
      class={['sd-alert-dialog-overlay', className]}
    />
  )
}

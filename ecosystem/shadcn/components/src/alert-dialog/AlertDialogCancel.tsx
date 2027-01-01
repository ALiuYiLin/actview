import { AlertDialogCancel as RekaAlertDialogCancel } from '@actview/reka-ui/alert-dialog'
import type { AlertDialogCancelProps } from '@actview/reka-ui/alert-dialog'

export function AlertDialogCancel(props: AlertDialogCancelProps) {
  const { class: className, ...rest } = props
  return (
    <RekaAlertDialogCancel
      {...rest}
      data-slot="alert-dialog-cancel"
      class={['sd-alert-dialog-cancel', className]}
    />
  )
}

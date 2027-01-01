import { AlertDialogAction as RekaAlertDialogAction } from '@actview/reka-ui/alert-dialog'
import type { AlertDialogActionProps } from '@actview/reka-ui/alert-dialog'

export function AlertDialogAction(props: AlertDialogActionProps) {
  const { class: className, ...rest } = props
  return (
    <RekaAlertDialogAction
      {...rest}
      data-slot="alert-dialog-action"
      class={['sd-alert-dialog-action', className]}
    />
  )
}

import { AlertDialogTrigger as RekaAlertDialogTrigger } from '@actview/reka-ui/alert-dialog'
import type { AlertDialogTriggerProps } from '@actview/reka-ui/alert-dialog'

export function AlertDialogTrigger(props: AlertDialogTriggerProps) {
  const { class: className, ...rest } = props
  return (
    <RekaAlertDialogTrigger
      {...rest}
      data-slot="alert-dialog-trigger"
      class={['sd-alert-dialog-trigger', className]}
    />
  )
}

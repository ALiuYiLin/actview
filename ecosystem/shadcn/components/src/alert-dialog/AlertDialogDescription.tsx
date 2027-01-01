import { AlertDialogDescription as RekaAlertDialogDescription } from '@actview/reka-ui/alert-dialog'
import type { AlertDialogDescriptionProps } from '@actview/reka-ui/alert-dialog'

export function AlertDialogDescription(props: AlertDialogDescriptionProps) {
  const { class: className, ...rest } = props
  return (
    <RekaAlertDialogDescription
      {...rest}
      data-slot="alert-dialog-description"
      class={['sd-alert-dialog-description', className]}
    />
  )
}

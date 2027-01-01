import { AlertDialogTitle as RekaAlertDialogTitle } from '@actview/reka-ui/alert-dialog'
import type { AlertDialogTitleProps } from '@actview/reka-ui/alert-dialog'

export function AlertDialogTitle(props: AlertDialogTitleProps) {
  const { class: className, ...rest } = props
  return (
    <RekaAlertDialogTitle
      {...rest}
      data-slot="alert-dialog-title"
      class={['sd-alert-dialog-title', className]}
    />
  )
}

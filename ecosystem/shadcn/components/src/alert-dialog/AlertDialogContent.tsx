import { AlertDialogContent as RekaAlertDialogContent } from '@actview/reka-ui/alert-dialog'
import type { AlertDialogContentProps } from '@actview/reka-ui/alert-dialog'

export function AlertDialogContent(props: AlertDialogContentProps) {
  const { class: className, ...rest } = props
  return (
    <RekaAlertDialogContent
      {...rest}
      data-slot="alert-dialog-content"
      class={['sd-alert-dialog-content', className]}
    />
  )
}

import type { ClassValue } from '@actview/jsx'
import { DialogContent as RekaDialogContent } from '@actview/reka-ui/dialog'
import type { DialogContentProps as RekaDialogContentProps } from '@actview/reka-ui/dialog'

export interface DialogContentProps extends RekaDialogContentProps {
  class?: ClassValue
}

export function DialogContent(props: DialogContentProps) {
  const { class: className, ...rest } = props
  return (
    <RekaDialogContent
      {...rest}
      data-slot="dialog-content"
      class={['sd-dialog-content', className]}
    />
  )
}

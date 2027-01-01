import type { ClassValue } from '@actview/jsx'
import { DialogDescription as RekaDialogDescription } from '@actview/reka-ui/dialog'
import type { DialogDescriptionProps as RekaDialogDescriptionProps } from '@actview/reka-ui/dialog'

export interface DialogDescriptionProps extends RekaDialogDescriptionProps {
  class?: ClassValue
}

export function DialogDescription(props: DialogDescriptionProps) {
  const { class: className, ...rest } = props
  return (
    <RekaDialogDescription
      {...rest}
      data-slot="dialog-description"
      class={['sd-dialog-description', className]}
    />
  )
}

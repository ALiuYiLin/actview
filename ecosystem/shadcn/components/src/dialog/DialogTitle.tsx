import type { ClassValue } from '@actview/jsx'
import { DialogTitle as RekaDialogTitle } from '@actview/reka-ui/dialog'
import type { DialogTitleProps as RekaDialogTitleProps } from '@actview/reka-ui/dialog'

export interface DialogTitleProps extends RekaDialogTitleProps {
  class?: ClassValue
}

export function DialogTitle(props: DialogTitleProps) {
  const { class: className, ...rest } = props
  return (
    <RekaDialogTitle
      {...rest}
      data-slot="dialog-title"
      class={['sd-dialog-title', className]}
    />
  )
}

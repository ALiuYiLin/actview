import { DialogClose as RekaDialogClose } from '@actview/reka-ui/dialog'
import type { DialogCloseProps } from '@actview/reka-ui/dialog'

export function DialogClose(props: DialogCloseProps) {
  const { class: className, ...rest } = props
  return (
    <RekaDialogClose
      {...rest}
      data-slot="dialog-close"
      class={['sd-dialog-close', className]}
    />
  )
}

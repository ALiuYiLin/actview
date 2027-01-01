import type { ClassValue } from '@actview/jsx'
import { DialogOverlay as RekaDialogOverlay } from '@actview/reka-ui/dialog'
import type { DialogOverlayProps as RekaDialogOverlayProps } from '@actview/reka-ui/dialog'

export interface DialogOverlayProps extends RekaDialogOverlayProps {
  class?: ClassValue
}

export function DialogOverlay(props: DialogOverlayProps) {
  const { class: className, ...rest } = props
  return (
    <RekaDialogOverlay
      {...rest}
      data-slot="dialog-overlay"
      class={['sd-dialog-overlay', className]}
    />
  )
}

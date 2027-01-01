import { DialogOverlay as RekaSheetOverlay } from '@actview/reka-ui/dialog'
import type { DialogOverlayProps } from '@actview/reka-ui/dialog'

export function SheetOverlay(props: DialogOverlayProps) {
  const { class: className, ...rest } = props
  return (
    <RekaSheetOverlay
      {...rest}
      data-slot="sheet-overlay"
      class={['sd-sheet-overlay', className]}
    />
  )
}

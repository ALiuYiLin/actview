import { DialogClose as RekaSheetClose } from '@actview/reka-ui/dialog'
import type { DialogCloseProps } from '@actview/reka-ui/dialog'

export function SheetClose(props: DialogCloseProps) {
  const { class: className, ...rest } = props
  return (
    <RekaSheetClose
      {...rest}
      data-slot="sheet-close"
      class={['sd-sheet-close', className]}
    />
  )
}

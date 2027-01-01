import { DialogDescription as RekaSheetDescription } from '@actview/reka-ui/dialog'
import type { DialogDescriptionProps } from '@actview/reka-ui/dialog'

export function SheetDescription(props: DialogDescriptionProps) {
  const { class: className, ...rest } = props
  return (
    <RekaSheetDescription
      {...rest}
      data-slot="sheet-description"
      class={['sd-sheet-description', className]}
    />
  )
}

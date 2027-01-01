import { DialogTitle as RekaSheetTitle } from '@actview/reka-ui/dialog'
import type { DialogTitleProps } from '@actview/reka-ui/dialog'

export function SheetTitle(props: DialogTitleProps) {
  const { class: className, ...rest } = props
  return (
    <RekaSheetTitle
      {...rest}
      data-slot="sheet-title"
      class={['sd-sheet-title', className]}
    />
  )
}

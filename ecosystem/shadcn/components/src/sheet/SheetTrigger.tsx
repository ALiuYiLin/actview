import { DialogTrigger as RekaSheetTrigger } from '@actview/reka-ui/dialog'
import type { DialogTriggerProps } from '@actview/reka-ui/dialog'

export function SheetTrigger(props: DialogTriggerProps) {
  const { class: className, ...rest } = props
  return (
    <RekaSheetTrigger
      {...rest}
      data-slot="sheet-trigger"
      class={['sd-sheet-trigger', className]}
    />
  )
}

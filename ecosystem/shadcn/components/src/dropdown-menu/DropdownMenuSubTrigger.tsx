import { DropdownMenuSubTrigger as RekaDropdownMenuSubTrigger } from '@actview/reka-ui/dropdown-menu'
import type { DropdownMenuSubTriggerProps } from '@actview/reka-ui/dropdown-menu'

export function DropdownMenuSubTrigger(props: DropdownMenuSubTriggerProps) {
  const { class: className, ...rest } = props
  return (
    <RekaDropdownMenuSubTrigger
      {...rest}
      data-slot="dropdown-menu-sub-trigger"
      class={['sd-dropdown-menu-sub-trigger', className]}
    />
  )
}

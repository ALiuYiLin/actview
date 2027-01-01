import { DropdownMenuRadioGroup as RekaDropdownMenuRadioGroup } from '@actview/reka-ui/dropdown-menu'
import type { DropdownMenuRadioGroupProps } from '@actview/reka-ui/dropdown-menu'

export function DropdownMenuRadioGroup(props: DropdownMenuRadioGroupProps) {
  const { class: className, ...rest } = props
  return (
    <RekaDropdownMenuRadioGroup
      {...rest}
      data-slot="dropdown-menu-radio-group"
      class={['sd-dropdown-menu-radio-group', className]}
    />
  )
}

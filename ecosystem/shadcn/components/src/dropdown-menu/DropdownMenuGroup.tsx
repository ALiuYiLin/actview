import { DropdownMenuGroup as RekaDropdownMenuGroup } from '@actview/reka-ui/dropdown-menu'
import type { DropdownMenuGroupProps } from '@actview/reka-ui/dropdown-menu'

export function DropdownMenuGroup(props: DropdownMenuGroupProps) {
  const { class: className, ...rest } = props
  return (
    <RekaDropdownMenuGroup
      {...rest}
      data-slot="dropdown-menu-group"
      class={['sd-dropdown-menu-group', className]}
    />
  )
}

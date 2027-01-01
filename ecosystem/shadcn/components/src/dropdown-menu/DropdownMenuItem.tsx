import { DropdownMenuItem as RekaDropdownMenuItem } from '@actview/reka-ui/dropdown-menu'
import type { DropdownMenuItemProps } from '@actview/reka-ui/dropdown-menu'

export function DropdownMenuItem(props: DropdownMenuItemProps) {
  const { class: className, ...rest } = props
  return (
    <RekaDropdownMenuItem
      {...rest}
      data-slot="dropdown-menu-item"
      class={['sd-dropdown-menu-item', className]}
    />
  )
}

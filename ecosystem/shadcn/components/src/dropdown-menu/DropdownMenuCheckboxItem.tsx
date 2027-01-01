import { DropdownMenuCheckboxItem as RekaDropdownMenuCheckboxItem } from '@actview/reka-ui/dropdown-menu'
import type { DropdownMenuCheckboxItemProps } from '@actview/reka-ui/dropdown-menu'

export function DropdownMenuCheckboxItem(props: DropdownMenuCheckboxItemProps) {
  const { class: className, ...rest } = props
  return (
    <RekaDropdownMenuCheckboxItem
      {...rest}
      data-slot="dropdown-menu-checkbox-item"
      class={['sd-dropdown-menu-checkbox-item', className]}
    />
  )
}

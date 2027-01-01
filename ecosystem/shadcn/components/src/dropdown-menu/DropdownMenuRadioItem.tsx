import { DropdownMenuRadioItem as RekaDropdownMenuRadioItem } from '@actview/reka-ui/dropdown-menu'
import type { DropdownMenuRadioItemProps } from '@actview/reka-ui/dropdown-menu'

export function DropdownMenuRadioItem(props: DropdownMenuRadioItemProps) {
  const { class: className, ...rest } = props
  return (
    <RekaDropdownMenuRadioItem
      {...rest}
      data-slot="dropdown-menu-radio-item"
      class={['sd-dropdown-menu-radio-item', className]}
    />
  )
}

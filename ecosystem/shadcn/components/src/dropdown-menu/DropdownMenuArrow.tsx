import { DropdownMenuArrow as RekaDropdownMenuArrow } from '@actview/reka-ui/dropdown-menu'
import type { DropdownMenuArrowProps } from '@actview/reka-ui/dropdown-menu'

export function DropdownMenuArrow(props: DropdownMenuArrowProps) {
  const { class: className, ...rest } = props
  return (
    <RekaDropdownMenuArrow
      {...rest}
      data-slot="dropdown-menu-arrow"
      class={['sd-dropdown-menu-arrow', className]}
    />
  )
}

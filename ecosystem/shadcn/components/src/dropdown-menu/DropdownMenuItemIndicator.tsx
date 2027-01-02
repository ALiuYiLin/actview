import { DropdownMenuItemIndicator as RekaDropdownMenuItemIndicator } from '@actview/reka-ui/dropdown-menu'
import type { DropdownMenuItemIndicatorProps } from '@actview/reka-ui/dropdown-menu'

export function DropdownMenuItemIndicator(
  props: DropdownMenuItemIndicatorProps,
) {
  const { class: className, ...rest } = props
  return (
    <RekaDropdownMenuItemIndicator
      {...rest}
      data-slot="dropdown-menu-item-indicator"
      class={['sd-dropdown-menu-item-indicator', className]}
    />
  )
}

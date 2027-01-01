import { DropdownMenuSeparator as RekaDropdownMenuSeparator } from '@actview/reka-ui/dropdown-menu'
import type { DropdownMenuSeparatorProps } from '@actview/reka-ui/dropdown-menu'

export function DropdownMenuSeparator(props: DropdownMenuSeparatorProps) {
  const { class: className, ...rest } = props
  return (
    <RekaDropdownMenuSeparator
      {...rest}
      data-slot="dropdown-menu-separator"
      class={['sd-dropdown-menu-separator', className]}
    />
  )
}

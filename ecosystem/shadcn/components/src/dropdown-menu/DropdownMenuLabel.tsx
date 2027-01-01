import { DropdownMenuLabel as RekaDropdownMenuLabel } from '@actview/reka-ui/dropdown-menu'
import type { DropdownMenuLabelProps } from '@actview/reka-ui/dropdown-menu'

export function DropdownMenuLabel(props: DropdownMenuLabelProps) {
  const { class: className, ...rest } = props
  return (
    <RekaDropdownMenuLabel
      {...rest}
      data-slot="dropdown-menu-label"
      class={['sd-dropdown-menu-label', className]}
    />
  )
}

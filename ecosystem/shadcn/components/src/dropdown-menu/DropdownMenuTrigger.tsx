import { DropdownMenuTrigger as RekaDropdownMenuTrigger } from '@actview/reka-ui/dropdown-menu'
import type { DropdownMenuTriggerProps } from '@actview/reka-ui/dropdown-menu'

export function DropdownMenuTrigger(props: DropdownMenuTriggerProps) {
  const { class: className, ...rest } = props
  return (
    <RekaDropdownMenuTrigger
      {...rest}
      data-slot="dropdown-menu-trigger"
      class={['sd-dropdown-menu-trigger', className]}
    />
  )
}

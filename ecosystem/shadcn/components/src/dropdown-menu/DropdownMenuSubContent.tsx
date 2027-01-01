import { DropdownMenuSubContent as RekaDropdownMenuSubContent } from '@actview/reka-ui/dropdown-menu'
import type { DropdownMenuSubContentProps } from '@actview/reka-ui/dropdown-menu'

export function DropdownMenuSubContent(props: DropdownMenuSubContentProps) {
  const { class: className, ...rest } = props
  return (
    <RekaDropdownMenuSubContent
      {...rest}
      data-slot="dropdown-menu-sub-content"
      class={['sd-dropdown-menu-sub-content', className]}
    />
  )
}

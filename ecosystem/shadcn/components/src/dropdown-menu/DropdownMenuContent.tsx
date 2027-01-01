import { DropdownMenuContent as RekaDropdownMenuContent } from '@actview/reka-ui/dropdown-menu'
import type { DropdownMenuContentProps } from '@actview/reka-ui/dropdown-menu'

export function DropdownMenuContent(props: DropdownMenuContentProps) {
  const { class: className, ...rest } = props
  return (
    <RekaDropdownMenuContent
      {...rest}
      data-slot="dropdown-menu-content"
      class={['sd-dropdown-menu-content', className]}
    />
  )
}

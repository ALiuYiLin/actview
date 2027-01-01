import { ContextMenuItem as RekaContextMenuItem } from '@actview/reka-ui/context-menu'
import type { ContextMenuItemProps } from '@actview/reka-ui/context-menu'

export function ContextMenuItem(props: ContextMenuItemProps) {
  const { class: className, ...rest } = props
  return (
    <RekaContextMenuItem
      {...rest}
      data-slot="context-menu-item"
      class={['sd-context-menu-item', className]}
    />
  )
}

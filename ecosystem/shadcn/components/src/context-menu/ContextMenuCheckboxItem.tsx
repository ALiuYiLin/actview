import { ContextMenuCheckboxItem as RekaContextMenuCheckboxItem } from '@actview/reka-ui/context-menu'
import type { ContextMenuCheckboxItemProps } from '@actview/reka-ui/context-menu'

export function ContextMenuCheckboxItem(props: ContextMenuCheckboxItemProps) {
  const { class: className, ...rest } = props
  return (
    <RekaContextMenuCheckboxItem
      {...rest}
      data-slot="context-menu-checkbox-item"
      class={['sd-context-menu-checkbox-item', className]}
    />
  )
}

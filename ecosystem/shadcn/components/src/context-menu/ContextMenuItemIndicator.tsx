import { ContextMenuItemIndicator as RekaContextMenuItemIndicator } from '@actview/reka-ui/context-menu'
import type { ContextMenuItemIndicatorProps } from '@actview/reka-ui/context-menu'

export function ContextMenuItemIndicator(props: ContextMenuItemIndicatorProps) {
  const { class: className, ...rest } = props
  return (
    <RekaContextMenuItemIndicator
      {...rest}
      data-slot="context-menu-item-indicator"
      class={['sd-context-menu-item-indicator', className]}
    />
  )
}

import { ContextMenuSeparator as RekaContextMenuSeparator } from '@actview/reka-ui/context-menu'
import type { ContextMenuSeparatorProps } from '@actview/reka-ui/context-menu'

export function ContextMenuSeparator(props: ContextMenuSeparatorProps) {
  const { class: className, ...rest } = props
  return (
    <RekaContextMenuSeparator
      {...rest}
      data-slot="context-menu-separator"
      class={['sd-context-menu-separator', className]}
    />
  )
}

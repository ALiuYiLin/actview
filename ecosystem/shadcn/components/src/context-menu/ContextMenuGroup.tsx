import { ContextMenuGroup as RekaContextMenuGroup } from '@actview/reka-ui/context-menu'
import type { ContextMenuGroupProps } from '@actview/reka-ui/context-menu'

export function ContextMenuGroup(props: ContextMenuGroupProps) {
  const { class: className, ...rest } = props
  return (
    <RekaContextMenuGroup
      {...rest}
      data-slot="context-menu-group"
      class={['sd-context-menu-group', className]}
    />
  )
}

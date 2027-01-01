import { ContextMenuSubContent as RekaContextMenuSubContent } from '@actview/reka-ui/context-menu'
import type { ContextMenuSubContentProps } from '@actview/reka-ui/context-menu'

export function ContextMenuSubContent(props: ContextMenuSubContentProps) {
  const { class: className, ...rest } = props
  return (
    <RekaContextMenuSubContent
      {...rest}
      data-slot="context-menu-sub-content"
      class={['sd-context-menu-sub-content', className]}
    />
  )
}

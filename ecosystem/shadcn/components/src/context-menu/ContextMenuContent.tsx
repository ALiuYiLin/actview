import { ContextMenuContent as RekaContextMenuContent } from '@actview/reka-ui/context-menu'
import type { ContextMenuContentProps } from '@actview/reka-ui/context-menu'

export function ContextMenuContent(props: ContextMenuContentProps) {
  const { class: className, ...rest } = props
  return (
    <RekaContextMenuContent
      {...rest}
      data-slot="context-menu-content"
      class={['sd-context-menu-content', className]}
    />
  )
}

import { ContextMenuArrow as RekaContextMenuArrow } from '@actview/reka-ui/context-menu'
import type { ContextMenuArrowProps } from '@actview/reka-ui/context-menu'

export function ContextMenuArrow(props: ContextMenuArrowProps) {
  const { class: className, ...rest } = props
  return (
    <RekaContextMenuArrow
      {...rest}
      data-slot="context-menu-arrow"
      class={['sd-context-menu-arrow', className]}
    />
  )
}

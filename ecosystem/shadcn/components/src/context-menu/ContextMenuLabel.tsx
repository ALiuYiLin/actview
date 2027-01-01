import { ContextMenuLabel as RekaContextMenuLabel } from '@actview/reka-ui/context-menu'
import type { ContextMenuLabelProps } from '@actview/reka-ui/context-menu'

export function ContextMenuLabel(props: ContextMenuLabelProps) {
  const { class: className, ...rest } = props
  return (
    <RekaContextMenuLabel
      {...rest}
      data-slot="context-menu-label"
      class={['sd-context-menu-label', className]}
    />
  )
}

import { ContextMenuTrigger as RekaContextMenuTrigger } from '@actview/reka-ui/context-menu'
import type { ContextMenuTriggerProps } from '@actview/reka-ui/context-menu'

export function ContextMenuTrigger(props: ContextMenuTriggerProps) {
  const { class: className, ...rest } = props
  return (
    <RekaContextMenuTrigger
      {...rest}
      data-slot="context-menu-trigger"
      class={['sd-context-menu-trigger', className]}
    />
  )
}

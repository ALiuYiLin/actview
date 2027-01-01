import { ContextMenuSubTrigger as RekaContextMenuSubTrigger } from '@actview/reka-ui/context-menu'
import type { ContextMenuSubTriggerProps } from '@actview/reka-ui/context-menu'

export function ContextMenuSubTrigger(props: ContextMenuSubTriggerProps) {
  const { class: className, ...rest } = props
  return (
    <RekaContextMenuSubTrigger
      {...rest}
      data-slot="context-menu-sub-trigger"
      class={['sd-context-menu-sub-trigger', className]}
    />
  )
}

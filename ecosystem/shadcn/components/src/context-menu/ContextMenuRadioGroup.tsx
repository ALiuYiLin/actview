import { ContextMenuRadioGroup as RekaContextMenuRadioGroup } from '@actview/reka-ui/context-menu'
import type { ContextMenuRadioGroupProps } from '@actview/reka-ui/context-menu'

export function ContextMenuRadioGroup(props: ContextMenuRadioGroupProps) {
  const { class: className, ...rest } = props
  return (
    <RekaContextMenuRadioGroup
      {...rest}
      data-slot="context-menu-radio-group"
      class={['sd-context-menu-radio-group', className]}
    />
  )
}

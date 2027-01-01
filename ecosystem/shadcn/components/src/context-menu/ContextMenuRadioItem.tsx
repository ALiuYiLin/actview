import { ContextMenuRadioItem as RekaContextMenuRadioItem } from '@actview/reka-ui/context-menu'
import type { ContextMenuRadioItemProps } from '@actview/reka-ui/context-menu'

export function ContextMenuRadioItem(props: ContextMenuRadioItemProps) {
  const { class: className, ...rest } = props
  return (
    <RekaContextMenuRadioItem
      {...rest}
      data-slot="context-menu-radio-item"
      class={['sd-context-menu-radio-item', className]}
    />
  )
}

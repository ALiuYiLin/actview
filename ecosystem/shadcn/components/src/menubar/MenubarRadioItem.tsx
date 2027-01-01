import { MenubarRadioItem as RekaMenubarRadioItem } from '@actview/reka-ui/menubar'
import type { MenubarRadioItemProps } from '@actview/reka-ui/menubar'

export function MenubarRadioItem(props: MenubarRadioItemProps) {
  const { class: className, ...rest } = props
  return (
    <RekaMenubarRadioItem
      {...rest}
      data-slot="menubar-radio-item"
      class={['sd-menubar-radio-item', className]}
    />
  )
}

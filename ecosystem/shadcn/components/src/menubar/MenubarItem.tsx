import { MenubarItem as RekaMenubarItem } from '@actview/reka-ui/menubar'
import type { MenubarItemProps } from '@actview/reka-ui/menubar'

export function MenubarItem(props: MenubarItemProps) {
  const { class: className, ...rest } = props
  return (
    <RekaMenubarItem
      {...rest}
      data-slot="menubar-item"
      class={['sd-menubar-item', className]}
    />
  )
}

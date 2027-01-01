import { MenubarCheckboxItem as RekaMenubarCheckboxItem } from '@actview/reka-ui/menubar'
import type { MenubarCheckboxItemProps } from '@actview/reka-ui/menubar'

export function MenubarCheckboxItem(props: MenubarCheckboxItemProps) {
  const { class: className, ...rest } = props
  return (
    <RekaMenubarCheckboxItem
      {...rest}
      data-slot="menubar-checkbox-item"
      class={['sd-menubar-checkbox-item', className]}
    />
  )
}

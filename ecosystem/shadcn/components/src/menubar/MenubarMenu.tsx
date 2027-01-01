import type { ClassValue } from '@actview/jsx'
import { MenubarMenu as RekaMenubarMenu } from '@actview/reka-ui/menubar'
import type { MenubarMenuProps } from '@actview/reka-ui/menubar'

export function MenubarMenu(
  props: MenubarMenuProps & { class?: ClassValue },
) {
  const { class: className, ...rest } = props
  return (
    <RekaMenubarMenu
      {...rest}
      data-slot="menubar-menu"
      class={['sd-menubar-menu', className]}
    />
  )
}

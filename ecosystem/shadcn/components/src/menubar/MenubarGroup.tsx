import { MenubarGroup as RekaMenubarGroup } from '@actview/reka-ui/menubar'
import type { MenubarGroupProps } from '@actview/reka-ui/menubar'

export function MenubarGroup(props: MenubarGroupProps) {
  const { class: className, ...rest } = props
  return (
    <RekaMenubarGroup
      {...rest}
      data-slot="menubar-group"
      class={['sd-menubar-group', className]}
    />
  )
}

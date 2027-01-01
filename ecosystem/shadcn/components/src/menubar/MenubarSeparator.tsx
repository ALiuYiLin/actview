import { MenubarSeparator as RekaMenubarSeparator } from '@actview/reka-ui/menubar'
import type { MenubarSeparatorProps } from '@actview/reka-ui/menubar'

export function MenubarSeparator(props: MenubarSeparatorProps) {
  const { class: className, ...rest } = props
  return (
    <RekaMenubarSeparator
      {...rest}
      data-slot="menubar-separator"
      class={['sd-menubar-separator', className]}
    />
  )
}

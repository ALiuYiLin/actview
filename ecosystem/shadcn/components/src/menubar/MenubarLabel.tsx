import { MenubarLabel as RekaMenubarLabel } from '@actview/reka-ui/menubar'
import type { MenubarLabelProps } from '@actview/reka-ui/menubar'

export function MenubarLabel(props: MenubarLabelProps) {
  const { class: className, ...rest } = props
  return (
    <RekaMenubarLabel
      {...rest}
      data-slot="menubar-label"
      class={['sd-menubar-label', className]}
    />
  )
}

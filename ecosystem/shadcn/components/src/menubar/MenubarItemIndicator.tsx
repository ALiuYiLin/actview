import { MenubarItemIndicator as RekaMenubarItemIndicator } from '@actview/reka-ui/menubar'
import type { MenubarItemIndicatorProps } from '@actview/reka-ui/menubar'

export function MenubarItemIndicator(props: MenubarItemIndicatorProps) {
  const { class: className, ...rest } = props
  return (
    <RekaMenubarItemIndicator
      {...rest}
      data-slot="menubar-item-indicator"
      class={['sd-menubar-item-indicator', className]}
    />
  )
}

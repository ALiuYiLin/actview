import { MenubarArrow as RekaMenubarArrow } from '@actview/reka-ui/menubar'
import type { MenubarArrowProps } from '@actview/reka-ui/menubar'

export function MenubarArrow(props: MenubarArrowProps) {
  const { class: className, ...rest } = props
  return (
    <RekaMenubarArrow
      {...rest}
      data-slot="menubar-arrow"
      class={['sd-menubar-arrow', className]}
    />
  )
}

import { MenubarContent as RekaMenubarContent } from '@actview/reka-ui/menubar'
import type { MenubarContentProps } from '@actview/reka-ui/menubar'

export function MenubarContent(props: MenubarContentProps) {
  const { class: className, ...rest } = props
  return (
    <RekaMenubarContent
      {...rest}
      data-slot="menubar-content"
      class={['sd-menubar-content', className]}
    />
  )
}

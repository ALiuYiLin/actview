import { MenubarSubContent as RekaMenubarSubContent } from '@actview/reka-ui/menubar'
import type { MenubarSubContentProps } from '@actview/reka-ui/menubar'

export function MenubarSubContent(props: MenubarSubContentProps) {
  const { class: className, ...rest } = props
  return (
    <RekaMenubarSubContent
      {...rest}
      data-slot="menubar-sub-content"
      class={['sd-menubar-sub-content', className]}
    />
  )
}

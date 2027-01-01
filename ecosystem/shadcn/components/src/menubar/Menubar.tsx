import { MenubarRoot as RekaMenubar } from '@actview/reka-ui/menubar'
import type { MenubarRootProps } from '@actview/reka-ui/menubar'

export function Menubar(props: MenubarRootProps) {
  const { class: className, ...rest } = props
  return (
    <RekaMenubar
      {...rest}
      data-slot="menubar"
      class={['sd-menubar', className]}
    />
  )
}

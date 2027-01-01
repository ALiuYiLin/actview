import { MenubarTrigger as RekaMenubarTrigger } from '@actview/reka-ui/menubar'
import type { MenubarTriggerProps } from '@actview/reka-ui/menubar'

export function MenubarTrigger(props: MenubarTriggerProps) {
  const { class: className, ...rest } = props
  return (
    <RekaMenubarTrigger
      {...rest}
      data-slot="menubar-trigger"
      class={['sd-menubar-trigger', className]}
    />
  )
}

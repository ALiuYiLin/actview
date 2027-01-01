import { MenubarSubTrigger as RekaMenubarSubTrigger } from '@actview/reka-ui/menubar'
import type { MenubarSubTriggerProps } from '@actview/reka-ui/menubar'

export function MenubarSubTrigger(props: MenubarSubTriggerProps) {
  const { class: className, ...rest } = props
  return (
    <RekaMenubarSubTrigger
      {...rest}
      data-slot="menubar-sub-trigger"
      class={['sd-menubar-sub-trigger', className]}
    />
  )
}

import { MenubarRadioGroup as RekaMenubarRadioGroup } from '@actview/reka-ui/menubar'
import type { MenubarRadioGroupProps } from '@actview/reka-ui/menubar'

export function MenubarRadioGroup(props: MenubarRadioGroupProps) {
  const { class: className, ...rest } = props
  return (
    <RekaMenubarRadioGroup
      {...rest}
      data-slot="menubar-radio-group"
      class={['sd-menubar-radio-group', className]}
    />
  )
}

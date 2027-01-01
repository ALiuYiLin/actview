import { ListboxGroup as RekaCommandGroup } from '@actview/reka-ui/listbox'
import type { ListboxGroupProps } from '@actview/reka-ui/listbox'

export function CommandGroup(props: ListboxGroupProps) {
  const { class: className, ...rest } = props
  return (
    <RekaCommandGroup
      {...rest}
      data-slot="command-group"
      class={['sd-command-group', className]}
    />
  )
}

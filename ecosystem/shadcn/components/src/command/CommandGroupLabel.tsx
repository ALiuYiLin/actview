import { ListboxGroupLabel as RekaCommandGroupLabel } from '@actview/reka-ui/listbox'
import type { ListboxGroupLabelProps } from '@actview/reka-ui/listbox'

export interface CommandGroupLabelProps extends ListboxGroupLabelProps {
  class?: any
}

export function CommandGroupLabel(props: CommandGroupLabelProps) {
  const { class: className, ...rest } = props
  return (
    <RekaCommandGroupLabel
      {...rest}
      data-slot="command-group-label"
      class={['sd-command-group-label', className]}
    />
  )
}

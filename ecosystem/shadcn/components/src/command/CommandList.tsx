import { ListboxContent as RekaCommandList } from '@actview/reka-ui/listbox'
import type { ListboxContentProps } from '@actview/reka-ui/listbox'

export function CommandList(props: ListboxContentProps) {
  const { class: className, ...rest } = props
  return (
    <RekaCommandList
      {...rest}
      data-slot="command-list"
      class={['sd-command-list', className]}
    />
  )
}

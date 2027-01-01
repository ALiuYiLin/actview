import { SelectGroup as RekaSelectGroup } from '@actview/reka-ui/select'
import type { SelectGroupProps } from '@actview/reka-ui/select'

export function SelectGroup(props: SelectGroupProps) {
  const { class: className, ...rest } = props
  return (
    <RekaSelectGroup
      {...rest}
      data-slot="select-group"
      class={['sd-select-group', className]}
    />
  )
}

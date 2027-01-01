import { SelectItem as RekaSelectItem } from '@actview/reka-ui/select'
import type { SelectItemProps } from '@actview/reka-ui/select'

export function SelectItem(props: SelectItemProps) {
  const { class: className, ...rest } = props
  return (
    <RekaSelectItem
      {...rest}
      data-slot="select-item"
      class={['sd-select-item', className]}
    />
  )
}

import { SelectItemText as RekaSelectItemText } from '@actview/reka-ui/select'
import type { SelectItemTextProps } from '@actview/reka-ui/select'

export function SelectItemText(props: SelectItemTextProps) {
  const { class: className, ...rest } = props
  return (
    <RekaSelectItemText
      {...rest}
      data-slot="select-item-text"
      class={['sd-select-item-text', className]}
    />
  )
}

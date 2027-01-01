import { ComboboxItem as RekaComboboxItem } from '@actview/reka-ui/combobox'
import type { ComboboxItemProps } from '@actview/reka-ui/combobox'

export function ComboboxItem(props: ComboboxItemProps) {
  const { class: className, ...rest } = props
  return (
    <RekaComboboxItem
      {...rest}
      data-slot="combobox-item"
      class={['sd-combobox-item', className]}
    />
  )
}

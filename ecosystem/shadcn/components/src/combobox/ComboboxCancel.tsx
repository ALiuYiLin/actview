import { ComboboxCancel as RekaComboboxCancel } from '@actview/reka-ui/combobox'
import type { ComboboxCancelProps } from '@actview/reka-ui/combobox'

export function ComboboxCancel(props: ComboboxCancelProps) {
  const { class: className, ...rest } = props
  return (
    <RekaComboboxCancel
      {...rest}
      data-slot="combobox-cancel"
      class={['sd-combobox-cancel', className]}
    />
  )
}

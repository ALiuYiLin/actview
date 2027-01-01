import { ComboboxItemIndicator as RekaComboboxItemIndicator } from '@actview/reka-ui/combobox'
import type { ComboboxItemIndicatorProps } from '@actview/reka-ui/combobox'

export function ComboboxItemIndicator(props: ComboboxItemIndicatorProps) {
  const { class: className, ...rest } = props
  return (
    <RekaComboboxItemIndicator
      {...rest}
      data-slot="combobox-item-indicator"
      class={['sd-combobox-item-indicator', className]}
    />
  )
}

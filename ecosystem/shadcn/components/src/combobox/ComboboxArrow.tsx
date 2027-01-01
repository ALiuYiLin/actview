import { ComboboxArrow as RekaComboboxArrow } from '@actview/reka-ui/combobox'
import type { ComboboxArrowProps } from '@actview/reka-ui/combobox'

export function ComboboxArrow(props: ComboboxArrowProps) {
  const { class: className, ...rest } = props
  return (
    <RekaComboboxArrow
      {...rest}
      data-slot="combobox-arrow"
      class={['sd-combobox-arrow', className]}
    />
  )
}

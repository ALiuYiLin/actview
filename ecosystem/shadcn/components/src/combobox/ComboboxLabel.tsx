import { ComboboxLabel as RekaComboboxLabel } from '@actview/reka-ui/combobox'
import type { ComboboxLabelProps } from '@actview/reka-ui/combobox'

export function ComboboxLabel(props: ComboboxLabelProps) {
  const { class: className, ...rest } = props
  return (
    <RekaComboboxLabel
      {...rest}
      data-slot="combobox-label"
      class={['sd-combobox-label', className]}
    />
  )
}

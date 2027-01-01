import { ComboboxInput as RekaComboboxInput } from '@actview/reka-ui/combobox'
import type { ComboboxInputProps } from '@actview/reka-ui/combobox'

export function ComboboxInput(props: ComboboxInputProps) {
  const { class: className, ...rest } = props
  return (
    <RekaComboboxInput
      {...rest}
      data-slot="combobox-input"
      class={['sd-combobox-input', className]}
    />
  )
}

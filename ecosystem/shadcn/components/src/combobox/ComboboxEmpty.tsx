import { ComboboxEmpty as RekaComboboxEmpty } from '@actview/reka-ui/combobox'
import type { ComboboxEmptyProps } from '@actview/reka-ui/combobox'

export function ComboboxEmpty(props: ComboboxEmptyProps) {
  const { class: className, ...rest } = props
  return (
    <RekaComboboxEmpty
      {...rest}
      data-slot="combobox-empty"
      class={['sd-combobox-empty', className]}
    />
  )
}

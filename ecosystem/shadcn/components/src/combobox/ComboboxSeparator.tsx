import { ComboboxSeparator as RekaComboboxSeparator } from '@actview/reka-ui/combobox'
import type { ComboboxSeparatorProps } from '@actview/reka-ui/combobox'

export function ComboboxSeparator(props: ComboboxSeparatorProps) {
  const { class: className, ...rest } = props
  return (
    <RekaComboboxSeparator
      {...rest}
      data-slot="combobox-separator"
      class={['sd-combobox-separator', className]}
    />
  )
}

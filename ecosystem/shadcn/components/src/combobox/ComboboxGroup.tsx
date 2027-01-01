import { ComboboxGroup as RekaComboboxGroup } from '@actview/reka-ui/combobox'
import type { ComboboxGroupProps } from '@actview/reka-ui/combobox'

export function ComboboxGroup(props: ComboboxGroupProps) {
  const { class: className, ...rest } = props
  return (
    <RekaComboboxGroup
      {...rest}
      data-slot="combobox-group"
      class={['sd-combobox-group', className]}
    />
  )
}

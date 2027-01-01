import { ComboboxTrigger as RekaComboboxTrigger } from '@actview/reka-ui/combobox'
import type { ComboboxTriggerProps } from '@actview/reka-ui/combobox'

export function ComboboxTrigger(props: ComboboxTriggerProps) {
  const { class: className, ...rest } = props
  return (
    <RekaComboboxTrigger
      {...rest}
      data-slot="combobox-trigger"
      class={['sd-combobox-trigger', className]}
    />
  )
}

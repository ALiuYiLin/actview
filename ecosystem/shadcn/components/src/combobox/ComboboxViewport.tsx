import { ComboboxViewport as RekaComboboxViewport } from '@actview/reka-ui/combobox'
import type { ComboboxViewportProps } from '@actview/reka-ui/combobox'

export function ComboboxViewport(props: ComboboxViewportProps) {
  const { class: className, ...rest } = props
  return (
    <RekaComboboxViewport
      {...rest}
      data-slot="combobox-viewport"
      class={['sd-combobox-viewport', className]}
    />
  )
}

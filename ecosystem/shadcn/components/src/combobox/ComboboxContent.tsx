import { ComboboxContent as RekaComboboxContent } from '@actview/reka-ui/combobox'
import type { ComboboxContentProps } from '@actview/reka-ui/combobox'

export function ComboboxContent(props: ComboboxContentProps) {
  const { class: className, ...rest } = props
  return (
    <RekaComboboxContent
      {...rest}
      data-slot="combobox-content"
      class={['sd-combobox-content', className]}
    />
  )
}

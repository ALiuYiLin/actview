import { ComboboxAnchor as RekaComboboxAnchor } from '@actview/reka-ui/combobox'
import type { ComboboxAnchorProps } from '@actview/reka-ui/combobox'

export function ComboboxAnchor(props: ComboboxAnchorProps) {
  const { class: className, ...rest } = props
  return (
    <RekaComboboxAnchor
      {...rest}
      data-slot="combobox-anchor"
      class={['sd-combobox-anchor', className]}
    />
  )
}

import { SelectItemIndicator as RekaSelectItemIndicator } from '@actview/reka-ui/select'
import type { SelectItemIndicatorProps } from '@actview/reka-ui/select'

export function SelectItemIndicator(props: SelectItemIndicatorProps) {
  const { class: className, ...rest } = props
  return (
    <RekaSelectItemIndicator
      {...rest}
      data-slot="select-item-indicator"
      class={['sd-select-item-indicator', className]}
    />
  )
}

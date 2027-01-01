import { RadioGroupItem as RekaRadioGroupItem } from '@actview/reka-ui/radio-group'
import type { RadioGroupItemProps } from '@actview/reka-ui/radio-group'

export function RadioGroupItem(props: RadioGroupItemProps) {
  const { class: className, ...rest } = props
  return (
    <RekaRadioGroupItem
      {...rest}
      data-slot="radio-group-item"
      class={['sd-radio-group-item', className]}
    />
  )
}

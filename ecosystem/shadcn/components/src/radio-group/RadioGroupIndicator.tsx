import { RadioGroupIndicator as RekaRadioGroupIndicator } from '@actview/reka-ui/radio-group'
import type { RadioGroupIndicatorProps } from '@actview/reka-ui/radio-group'

export function RadioGroupIndicator(props: RadioGroupIndicatorProps) {
  const { class: className, ...rest } = props
  return (
    <RekaRadioGroupIndicator
      {...rest}
      data-slot="radio-group-indicator"
      class={['sd-radio-group-indicator', className]}
    />
  )
}

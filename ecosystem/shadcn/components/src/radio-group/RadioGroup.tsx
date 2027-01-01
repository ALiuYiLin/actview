import { RadioGroupRoot as RekaRadioGroup } from '@actview/reka-ui/radio-group'
import type { RadioGroupRootProps } from '@actview/reka-ui/radio-group'

export function RadioGroup(props: RadioGroupRootProps) {
  const { class: className, ...rest } = props
  return (
    <RekaRadioGroup
      {...rest}
      data-slot="radio-group"
      class={['sd-radio-group', className]}
    />
  )
}

import { CheckboxIndicator as RekaCheckboxIndicator } from '@actview/reka-ui/checkbox'
import type { CheckboxIndicatorProps } from '@actview/reka-ui/checkbox'

export function CheckboxIndicator(props: CheckboxIndicatorProps) {
  const { class: className, ...rest } = props
  return (
    <RekaCheckboxIndicator
      {...rest}
      data-slot="checkbox-indicator"
      class={['sd-checkbox-indicator', className]}
    />
  )
}

import { CheckboxRoot as RekaCheckbox } from '@actview/reka-ui/checkbox'
import type { CheckboxRootProps } from '@actview/reka-ui/checkbox'

export function Checkbox(props: CheckboxRootProps<any, any>) {
  const { class: className, ...rest } = props
  return (
    <RekaCheckbox
      {...rest}
      data-slot="checkbox"
      class={['sd-checkbox', className]}
    />
  )
}

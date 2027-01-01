import { SelectValue as RekaSelectValue } from '@actview/reka-ui/select'
import type { SelectValueProps } from '@actview/reka-ui/select'

export function SelectValue(props: SelectValueProps) {
  const { class: className, ...rest } = props
  return (
    <RekaSelectValue
      {...rest}
      data-slot="select-value"
      class={['sd-select-value', className]}
    />
  )
}

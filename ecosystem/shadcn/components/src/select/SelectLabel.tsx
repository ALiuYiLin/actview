import { SelectLabel as RekaSelectLabel } from '@actview/reka-ui/select'
import type { SelectLabelProps } from '@actview/reka-ui/select'

export function SelectLabel(props: SelectLabelProps) {
  const { class: className, ...rest } = props
  return (
    <RekaSelectLabel
      {...rest}
      data-slot="select-label"
      class={['sd-select-label', className]}
    />
  )
}

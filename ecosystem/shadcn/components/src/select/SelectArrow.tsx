import { SelectArrow as RekaSelectArrow } from '@actview/reka-ui/select'
import type { SelectArrowProps } from '@actview/reka-ui/select'

export function SelectArrow(props: SelectArrowProps) {
  const { class: className, ...rest } = props
  return (
    <RekaSelectArrow
      {...rest}
      data-slot="select-arrow"
      class={['sd-select-arrow', className]}
    />
  )
}

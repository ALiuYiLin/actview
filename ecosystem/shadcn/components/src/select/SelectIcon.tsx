import { SelectIcon as RekaSelectIcon } from '@actview/reka-ui/select'
import type { SelectIconProps } from '@actview/reka-ui/select'

export function SelectIcon(props: SelectIconProps) {
  const { class: className, ...rest } = props
  return (
    <RekaSelectIcon
      {...rest}
      data-slot="select-icon"
      class={['sd-select-icon', className]}
    />
  )
}

import { SelectSeparator as RekaSelectSeparator } from '@actview/reka-ui/select'
import type { SelectSeparatorProps } from '@actview/reka-ui/select'

export function SelectSeparator(props: SelectSeparatorProps) {
  const { class: className, ...rest } = props
  return (
    <RekaSelectSeparator
      {...rest}
      data-slot="select-separator"
      class={['sd-select-separator', className]}
    />
  )
}

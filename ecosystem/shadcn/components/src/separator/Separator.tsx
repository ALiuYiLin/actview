import { Separator as RekaSeparator } from '@actview/reka-ui/separator'
import type { SeparatorProps } from '@actview/reka-ui/separator'

export function Separator(props: SeparatorProps) {
  const { class: className, ...rest } = props
  return (
    <RekaSeparator
      {...rest}
      data-slot="separator"
      class={['sd-separator', className]}
    />
  )
}

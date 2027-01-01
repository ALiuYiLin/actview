import { SelectViewport as RekaSelectViewport } from '@actview/reka-ui/select'
import type { SelectViewportProps } from '@actview/reka-ui/select'

export function SelectViewport(props: SelectViewportProps) {
  const { class: className, ...rest } = props
  return (
    <RekaSelectViewport
      {...rest}
      data-slot="select-viewport"
      class={['sd-select-viewport', className]}
    />
  )
}

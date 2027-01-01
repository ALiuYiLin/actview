import { SelectTrigger as RekaSelectTrigger } from '@actview/reka-ui/select'
import type { SelectTriggerProps } from '@actview/reka-ui/select'

export function SelectTrigger(props: SelectTriggerProps) {
  const { class: className, ...rest } = props
  return (
    <RekaSelectTrigger
      {...rest}
      data-slot="select-trigger"
      class={['sd-select-trigger', className]}
    />
  )
}

import { PopoverTrigger as RekaPopoverTrigger } from '@actview/reka-ui/popover'
import type { PopoverTriggerProps } from '@actview/reka-ui/popover'

export function PopoverTrigger(props: PopoverTriggerProps) {
  const { class: className, ...rest } = props
  return (
    <RekaPopoverTrigger
      {...rest}
      data-slot="popover-trigger"
      class={['sd-popover-trigger', className]}
    />
  )
}

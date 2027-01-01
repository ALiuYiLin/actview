import { TooltipTrigger as RekaTooltipTrigger } from '@actview/reka-ui/tooltip'
import type { TooltipTriggerProps } from '@actview/reka-ui/tooltip'

export function TooltipTrigger(props: TooltipTriggerProps) {
  const { class: className, ...rest } = props
  return (
    <RekaTooltipTrigger
      {...rest}
      data-slot="tooltip-trigger"
      class={['sd-tooltip-trigger', className]}
    />
  )
}

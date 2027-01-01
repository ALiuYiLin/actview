import { TooltipArrow as RekaTooltipArrow } from '@actview/reka-ui/tooltip'
import type { TooltipArrowProps } from '@actview/reka-ui/tooltip'

export function TooltipArrow(props: TooltipArrowProps) {
  const { class: className, ...rest } = props
  return (
    <RekaTooltipArrow
      {...rest}
      data-slot="tooltip-arrow"
      class={['sd-tooltip-arrow', className]}
    />
  )
}

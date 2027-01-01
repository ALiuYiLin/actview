import { TooltipContent as RekaTooltipContent } from '@actview/reka-ui/tooltip'
import type { TooltipContentProps } from '@actview/reka-ui/tooltip'

export function TooltipContent(props: TooltipContentProps) {
  const { class: className, ...rest } = props
  return (
    <RekaTooltipContent
      {...rest}
      data-slot="tooltip-content"
      class={['sd-tooltip-content', className]}
    />
  )
}

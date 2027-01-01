import { PopoverArrow as RekaPopoverArrow } from '@actview/reka-ui/popover'
import type { PopoverArrowProps } from '@actview/reka-ui/popover'

export function PopoverArrow(props: PopoverArrowProps) {
  const { class: className, ...rest } = props
  return (
    <RekaPopoverArrow
      {...rest}
      data-slot="popover-arrow"
      class={['sd-popover-arrow', className]}
    />
  )
}

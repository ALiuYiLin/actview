import { PopoverClose as RekaPopoverClose } from '@actview/reka-ui/popover'
import type { PopoverCloseProps } from '@actview/reka-ui/popover'

export function PopoverClose(props: PopoverCloseProps) {
  const { class: className, ...rest } = props
  return (
    <RekaPopoverClose
      {...rest}
      data-slot="popover-close"
      class={['sd-popover-close', className]}
    />
  )
}

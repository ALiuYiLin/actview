import { PopoverContent as RekaPopoverContent } from '@actview/reka-ui/popover'
import type { PopoverContentProps } from '@actview/reka-ui/popover'

export function PopoverContent(props: PopoverContentProps) {
  const { class: className, ...rest } = props
  return (
    <RekaPopoverContent
      {...rest}
      data-slot="popover-content"
      class={['sd-popover-content', className]}
    />
  )
}

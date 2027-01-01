import { PopoverAnchor as RekaPopoverAnchor } from '@actview/reka-ui/popover'
import type { PopoverAnchorProps } from '@actview/reka-ui/popover'

export function PopoverAnchor(props: PopoverAnchorProps) {
  const { class: className, ...rest } = props
  return (
    <RekaPopoverAnchor
      {...rest}
      data-slot="popover-anchor"
      class={['sd-popover-anchor', className]}
    />
  )
}

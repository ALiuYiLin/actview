import { HoverCardArrow as RekaHoverCardArrow } from '@actview/reka-ui/hover-card'
import type { HoverCardArrowProps } from '@actview/reka-ui/hover-card'

export function HoverCardArrow(props: HoverCardArrowProps) {
  const { class: className, ...rest } = props
  return (
    <RekaHoverCardArrow
      {...rest}
      data-slot="hover-card-arrow"
      class={['sd-hover-card-arrow', className]}
    />
  )
}

import { HoverCardContent as RekaHoverCardContent } from '@actview/reka-ui/hover-card'
import type { HoverCardContentProps } from '@actview/reka-ui/hover-card'

export function HoverCardContent(props: HoverCardContentProps) {
  const { class: className, ...rest } = props
  return (
    <RekaHoverCardContent
      {...rest}
      data-slot="hover-card-content"
      class={['sd-hover-card-content', className]}
    />
  )
}

import { HoverCardTrigger as RekaHoverCardTrigger } from '@actview/reka-ui/hover-card'
import type { HoverCardTriggerProps } from '@actview/reka-ui/hover-card'

export function HoverCardTrigger(props: HoverCardTriggerProps) {
  const { class: className, ...rest } = props
  return (
    <RekaHoverCardTrigger
      {...rest}
      data-slot="hover-card-trigger"
      class={['sd-hover-card-trigger', className]}
    />
  )
}

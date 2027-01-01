import { CollapsibleTrigger as RekaCollapsibleTrigger } from '@actview/reka-ui/collapsible'
import type { CollapsibleTriggerProps } from '@actview/reka-ui/collapsible'

export function CollapsibleTrigger(props: CollapsibleTriggerProps) {
  const { class: className, ...rest } = props
  return (
    <RekaCollapsibleTrigger
      {...rest}
      data-slot="collapsible-trigger"
      class={['sd-collapsible-trigger', className]}
    />
  )
}

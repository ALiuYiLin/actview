import { CollapsibleRoot as RekaCollapsible } from '@actview/reka-ui/collapsible'
import type { CollapsibleRootProps } from '@actview/reka-ui/collapsible'

export function Collapsible(props: CollapsibleRootProps) {
  const { class: className, ...rest } = props
  return (
    <RekaCollapsible
      {...rest}
      data-slot="collapsible"
      class={['sd-collapsible', className]}
    />
  )
}

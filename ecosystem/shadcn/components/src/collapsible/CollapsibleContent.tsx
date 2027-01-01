import { CollapsibleContent as RekaCollapsibleContent } from '@actview/reka-ui/collapsible'
import type { CollapsibleContentProps } from '@actview/reka-ui/collapsible'

export function CollapsibleContent(props: CollapsibleContentProps) {
  const { class: className, ...rest } = props
  return (
    <RekaCollapsibleContent
      {...rest}
      data-slot="collapsible-content"
      class={['sd-collapsible-content', className]}
    />
  )
}

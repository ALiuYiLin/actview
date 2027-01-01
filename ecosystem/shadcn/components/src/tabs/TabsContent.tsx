import { TabsContent as RekaTabsContent } from '@actview/reka-ui/tabs'
import type { TabsContentProps } from '@actview/reka-ui/tabs'

export function TabsContent(props: TabsContentProps) {
  const { class: className, ...rest } = props
  return (
    <RekaTabsContent
      {...rest}
      data-slot="tabs-content"
      class={['sd-tabs-content', className]}
    />
  )
}

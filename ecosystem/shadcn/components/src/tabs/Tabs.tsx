import { TabsRoot as RekaTabs } from '@actview/reka-ui/tabs'
import type { TabsRootProps, TabsValue } from '@actview/reka-ui/tabs'

export function Tabs(props: TabsRootProps<TabsValue>) {
  const { class: className, ...rest } = props
  return (
    <RekaTabs
      {...rest}
      data-slot="tabs"
      class={['sd-tabs', className]}
    />
  )
}

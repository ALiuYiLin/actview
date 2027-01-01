import { TabsTrigger as RekaTabsTrigger } from '@actview/reka-ui/tabs'
import type { TabsTriggerProps } from '@actview/reka-ui/tabs'

export function TabsTrigger(props: TabsTriggerProps) {
  const { class: className, ...rest } = props
  return (
    <RekaTabsTrigger
      {...rest}
      data-slot="tabs-trigger"
      class={['sd-tabs-trigger', className]}
    />
  )
}

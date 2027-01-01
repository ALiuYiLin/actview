import { TabsList as RekaTabsList } from '@actview/reka-ui/tabs'
import type { TabsListProps } from '@actview/reka-ui/tabs'

export function TabsList(props: TabsListProps) {
  const { class: className, ...rest } = props
  return (
    <RekaTabsList
      {...rest}
      data-slot="tabs-list"
      class={['sd-tabs-list', className]}
    />
  )
}

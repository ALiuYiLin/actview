import { defineComponent } from 'actview'
import { createElement } from '@actview/jsx'
import type { ClassValue, Component, ComponentFunction } from '@actview/jsx'
import { TabsContent as RekaTabsContent, TabsList as RekaTabsList, TabsRoot, TabsTrigger as RekaTabsTrigger } from '@actview/reka-ui/tabs'

function styled<P extends Record<string, any>>(base: ComponentFunction<P> | Component<P>, slot: string) {
  return defineComponent(function StyledPart(props: P) {
    return () => {
      const { class: className, ...rest } = props as P & { class?: ClassValue }
      return createElement(base, {
        ...rest,
        'data-slot': slot,
        class: ['sd-' + slot, className],
      })
    }
  }, slot)
}

export type {
  TabsContentProps,
  TabsListProps,
  TabsRootProps as TabsProps,
  TabsTriggerProps,
} from '@actview/reka-ui/tabs'
export const Tabs = styled(TabsRoot, 'tabs')
export const TabsList = styled(RekaTabsList, 'tabs-list')
export const TabsTrigger = styled(RekaTabsTrigger, 'tabs-trigger')
export const TabsContent = styled(RekaTabsContent, 'tabs-content')

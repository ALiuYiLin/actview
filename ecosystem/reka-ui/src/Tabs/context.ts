import { createContext, useContext } from 'actview'
import type { ComputedRef, Ref } from 'actview'

export type TabsValue = string | number
export type TabsOrientation = 'horizontal' | 'vertical'
export type TabsDirection = 'ltr' | 'rtl'
export type TabsActivationMode = 'automatic' | 'manual'

export interface TabsTriggerRecord {
  value: () => TabsValue
  disabled: () => boolean
}

export interface TabsContextValue {
  baseId: string
  modelValue: ComputedRef<TabsValue | undefined>
  setValue: (value: TabsValue) => void
  orientation: ComputedRef<TabsOrientation>
  activationMode: ComputedRef<TabsActivationMode>
  dir: ComputedRef<TabsDirection>
  unmountOnHide: ComputedRef<boolean>
  tabsList: Ref<HTMLElement | null>
  triggerIds: Ref<Map<TabsValue, string>>
  contentIds: Ref<Map<TabsValue, string>>
  firstEnabledValue: ComputedRef<TabsValue | undefined>
  registerTrigger: (item: TabsTriggerRecord) => void
  unregisterTrigger: (item: TabsTriggerRecord) => void
  registerTriggerId: (value: TabsValue, id: string) => void
  unregisterTriggerId: (value: TabsValue, id: string) => void
  registerContentId: (value: TabsValue, id: string) => void
  unregisterContentId: (value: TabsValue, id: string) => void
}

export const TabsContext = createContext<TabsContextValue | null>(null)

export function useTabsContext(name = 'Tabs'): TabsContextValue {
  const context = useContext(TabsContext)
  if (!context) {
    throw new Error(`[reka-ui] ${name} must be used inside TabsRoot.`)
  }
  return context
}

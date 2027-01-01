import { createContext, useContext } from 'actview'
import type { ComputedRef, Ref } from 'actview'

export interface PopoverContextValue {
  open: ComputedRef<boolean>
  modal: ComputedRef<boolean>
  unmountOnHide: ComputedRef<boolean>
  onOpenChange: (value: boolean) => void
  triggerElement: Ref<HTMLElement | null>
  hasCustomAnchor: Ref<boolean>
  triggerId: Ref<string>
  contentId: Ref<string>
  generatedTriggerId: string
  generatedContentId: string
}

export const PopoverContext = createContext<PopoverContextValue | null>(null)

export function usePopoverContext(name = 'Popover'): PopoverContextValue {
  const context = useContext(PopoverContext)
  if (!context) {
    throw new Error(`[reka-ui] ${name} must be used inside PopoverRoot.`)
  }
  return context
}

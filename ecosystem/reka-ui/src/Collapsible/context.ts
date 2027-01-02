import { createContext, useContext } from 'actview'
import type { ComputedRef, Ref } from 'actview'

export interface CollapsibleContextValue {
  generatedContentId: string
  contentId: Ref<string>
  open: ComputedRef<boolean>
  disabled: ComputedRef<boolean>
  unmountOnHide: ComputedRef<boolean>
  toggle: () => void
}

export const CollapsibleContext = createContext<CollapsibleContextValue | null>(
  null,
)

export function useCollapsibleContext(
  name = 'Collapsible',
): CollapsibleContextValue {
  const context = useContext(CollapsibleContext)
  if (!context) {
    throw new Error(`[reka-ui] ${name} must be used inside CollapsibleRoot.`)
  }
  return context
}

import { createContext, useContext } from 'actview'
import type { ComputedRef, Ref } from 'actview'

export interface HoverCardContextValue {
  open: ComputedRef<boolean>
  onOpenChange: (value: boolean) => void
  onOpen: (owner?: object) => void
  onCancelOpen: (owner: object) => void
  onClose: () => void
  onDismiss: () => void
  hasSelectionRef: Ref<boolean>
  isPointerDownOnContentRef: Ref<boolean>
  triggerElement: Ref<HTMLElement | null>
  enableTouch: ComputedRef<boolean>
}

export const HoverCardContext =
  createContext<HoverCardContextValue | null>(null)

export function useHoverCardContext(
  name = 'HoverCard',
): HoverCardContextValue {
  const context = useContext(HoverCardContext)
  if (!context) {
    throw new Error(`[reka-ui] ${name} must be used inside HoverCardRoot.`)
  }
  return context
}

import { createContext, useContext } from 'actview'
import type { ComputedRef, Ref } from 'actview'
import type { CloseReason } from '../internal/dom'

export interface DialogContextValue {
  generatedContentId: string
  generatedTitleId: string
  generatedDescriptionId: string
  contentId: Ref<string>
  titleId: Ref<string>
  descriptionId: Ref<string>
  open: ComputedRef<boolean>
  modal: ComputedRef<boolean>
  unmountOnHide: ComputedRef<boolean>
  setOpen: (value: boolean, reason?: CloseReason) => void
  close: (reason?: CloseReason) => void
  closeReason: Ref<CloseReason>
  triggerElement: Ref<HTMLElement | null>
  contentElement: Ref<HTMLElement | null>
  previouslyFocused: Ref<HTMLElement | null>
}

export const DialogContext = createContext<DialogContextValue | null>(null)

export function useDialogContext(name = 'Dialog'): DialogContextValue {
  const context = useContext(DialogContext)
  if (!context) {
    throw new Error(`[reka-ui] ${name} must be used inside DialogRoot.`)
  }
  return context
}

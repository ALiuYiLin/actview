import { createContext, useContext } from 'actview'
import type { ComputedRef, Ref } from 'actview'

export interface AccordionRootContextValue {
  modelValue: ComputedRef<string | string[] | undefined>
  isSingle: ComputedRef<boolean>
  disabled: ComputedRef<boolean>
  orientation: ComputedRef<'horizontal' | 'vertical'>
  dir: ComputedRef<'ltr' | 'rtl'>
  unmountOnHide: ComputedRef<boolean>
  collapsible: ComputedRef<boolean>
  parentElement: Ref<HTMLElement | null>
  changeModelValue: (value: string) => void
}

export interface AccordionItemContextValue {
  value: string
  open: ComputedRef<boolean>
  disabled: ComputedRef<boolean>
  unmountOnHide: ComputedRef<boolean>
  triggerId: Ref<string>
  contentId: Ref<string>
  generatedTriggerId: string
  generatedContentId: string
}

export const AccordionRootContext =
  createContext<AccordionRootContextValue | null>(null)
export const AccordionItemContext =
  createContext<AccordionItemContextValue | null>(null)

export function useAccordionRootContext(
  name = 'Accordion',
): AccordionRootContextValue {
  const context = useContext(AccordionRootContext)
  if (!context) {
    throw new Error(`[reka-ui] ${name} must be used inside AccordionRoot.`)
  }
  return context
}

export function useAccordionItemContext(
  name = 'Accordion',
): AccordionItemContextValue {
  const context = useContext(AccordionItemContext)
  if (!context) {
    throw new Error(`[reka-ui] ${name} must be used inside AccordionItem.`)
  }
  return context
}

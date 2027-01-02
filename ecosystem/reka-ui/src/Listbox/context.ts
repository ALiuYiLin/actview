import { createContext, useContext } from 'actview'
import type { ComputedRef, Ref } from 'actview'

export type ListboxOrientation = 'horizontal' | 'vertical'
export type ListboxDirection = 'ltr' | 'rtl'
export type ListboxSelectionBehavior = 'toggle' | 'replace'
export type ListboxComparator = string | ((a: any, b: any) => boolean)

export interface ListboxItemRecord {
  value: () => any
  disabled: () => boolean
  element: () => HTMLElement | null
  id: () => string | undefined
}

export interface ListboxItemContextValue {
  isSelected: ComputedRef<boolean>
}

export interface ListboxGroupContextValue {
  id: Ref<string>
}

export interface ListboxRootContextValue {
  modelValue: ComputedRef<any>
  multiple: ComputedRef<boolean>
  max: ComputedRef<number>
  orientation: ComputedRef<ListboxOrientation>
  dir: ComputedRef<ListboxDirection>
  disabled: ComputedRef<boolean>
  highlightOnHover: ComputedRef<boolean>
  loop: ComputedRef<boolean>
  selectionBehavior: ComputedRef<ListboxSelectionBehavior>
  by: ListboxComparator | undefined
  highlightedElement: Ref<HTMLElement | null>
  /** Whether keyboard focus can land on the items. A filter turns this off. */
  focusable: Ref<boolean>
  items: Ref<ListboxItemRecord[]>
  registerItem: (item: ListboxItemRecord) => void
  unregisterItem: (item: ListboxItemRecord) => void
  isSelected: (value: any) => boolean
  selectItem: (element: HTMLElement, value: any) => boolean
  changeHighlight: (
    element: HTMLElement,
    scrollIntoView?: boolean,
    focus?: boolean,
  ) => void
  onKeydownNavigation: (event: KeyboardEvent) => void
  onKeydownEnter: (event: KeyboardEvent) => void
  onKeydownTypeAhead: (event: KeyboardEvent) => void
  onEnter: (event: Event) => void
  onLeave: (event: Event) => void
  onCompositionStart: () => void
  onCompositionEnd: () => void
  highlightFirstItem: () => void
  highlightItem: (value: any, options?: { focus?: boolean }) => void
  highlightSelected: (scroll?: boolean) => void
  clearHighlight: () => void
}

export const ListboxRootContext = createContext<ListboxRootContextValue | null>(
  null,
)
export const ListboxItemContext = createContext<ListboxItemContextValue | null>(
  null,
)
export const ListboxGroupContext =
  createContext<ListboxGroupContextValue | null>(null)

export function useListboxRootContext(
  name = 'Listbox',
): ListboxRootContextValue {
  const context = useContext(ListboxRootContext)
  if (!context) {
    throw new Error(`[reka-ui] ${name} must be used inside ListboxRoot.`)
  }
  return context
}

export function useListboxItemContext(
  name = 'Listbox',
): ListboxItemContextValue {
  const context = useContext(ListboxItemContext)
  if (!context) {
    throw new Error(`[reka-ui] ${name} must be used inside ListboxItem.`)
  }
  return context
}

export function useListboxGroupContext(
  name = 'ListboxGroupLabel',
): ListboxGroupContextValue | null {
  const context = useContext(ListboxGroupContext)
  if (!context) {
    // The upstream label may be rendered outside a group; keep the id local.
    void name
    return null
  }
  return context
}

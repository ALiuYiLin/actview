import { createContext, useContext } from 'actview'
import type {
  ComputedRef,
  Ref,
  WritableComputedRef,
} from 'actview'

export type ComboboxPosition = 'inline' | 'popper'
export type ComboboxDirection = 'ltr' | 'rtl'

export interface ComboboxFilterState {
  count: number
  items: Map<string, number>
  groups: Set<string>
}

export interface ComboboxRootContextValue {
  modelValue: WritableComputedRef<any>
  multiple: ComputedRef<boolean>
  disabled: ComputedRef<boolean>
  open: WritableComputedRef<boolean>
  onOpenChange: (value: boolean) => void
  contentId: Ref<string>
  isUserInputted: Ref<boolean>
  isVirtual: Ref<boolean>
  inputElement: Ref<HTMLInputElement | null>
  onInputElementChange: (element: HTMLInputElement | null) => void
  focusInputOnOpen: Ref<boolean>
  triggerElement: Ref<HTMLElement | null>
  onTriggerElementChange: (element: HTMLElement | null) => void
  parentElement: Ref<HTMLElement | null>
  resetSearchTermOnSelect: ComputedRef<boolean>
  resetSearchTermOnBlur: ComputedRef<boolean>
  onResetSearchTerm: (listener: () => void) => () => void
  requestResetSearchTerm: () => void
  onSetInputText: (listener: (value: string) => void) => () => void
  requestSetInputText: (value: string) => void
  allItems: Ref<Map<string, string>>
  allGroups: Ref<Map<string, Set<string>>>
  itemsVersion: Ref<number>
  filterSearch: Ref<string>
  filterState: ComputedRef<ComboboxFilterState>
  ignoreFilter: ComputedRef<boolean>
  openOnFocus: ComputedRef<boolean>
  openOnClick: ComputedRef<boolean>
  resetModelValueOnClear: ComputedRef<boolean>
  getClearValue: () => any
  unmountOnHide: ComputedRef<boolean>
  isEmpty: ComputedRef<boolean>
  dir: ComputedRef<ComboboxDirection>
  highlightOnHover: ComputedRef<boolean>
  loop: ComputedRef<boolean>
  registerItem: (id: string, text: string, groupId?: string) => void
  unregisterItem: (id: string, groupId?: string) => void
  registerGroup: (id: string) => void
  unregisterGroup: (id: string) => void
}

export interface ComboboxGroupContextValue {
  id: Ref<string>
  labelId: Ref<string>
}

export interface ComboboxContentContextValue {
  position: ComputedRef<ComboboxPosition>
}

export const ComboboxRootContext =
  createContext<ComboboxRootContextValue | null>(null)
export const ComboboxGroupContext =
  createContext<ComboboxGroupContextValue | null>(null)
export const ComboboxContentContext =
  createContext<ComboboxContentContextValue | null>(null)

export function useComboboxRootContext(
  name = 'Combobox',
): ComboboxRootContextValue {
  const context = useContext(ComboboxRootContext)
  if (!context) {
    throw new Error(`[reka-ui] ${name} must be used inside ComboboxRoot.`)
  }
  return context
}

export function useComboboxGroupContext(): ComboboxGroupContextValue | null {
  return useContext(ComboboxGroupContext)
}

export function useComboboxContentContext(
  name = 'Combobox',
): ComboboxContentContextValue | null {
  void name
  return useContext(ComboboxContentContext)
}

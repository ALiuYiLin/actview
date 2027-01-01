import { createContext, ref, useContext } from 'actview'
import type {
  ComputedRef,
  Ref,
  WritableComputedRef,
} from 'actview'
import type { ValueComparator } from './utils'

export type SelectDirection = 'ltr' | 'rtl'
export type SelectPosition = 'item-aligned' | 'popper'

export interface SelectOptionRecord {
  value: any
  disabled: () => boolean
  textContent: () => string
  element: () => HTMLElement | null
  textId: () => string | undefined
  typeaheadSelect?: (event: KeyboardEvent) => void
}

export interface SelectRootContextValue {
  open: WritableComputedRef<boolean>
  modelValue: WritableComputedRef<any>
  multiple: ComputedRef<boolean>
  disabled: ComputedRef<boolean>
  required: ComputedRef<boolean>
  dir: ComputedRef<SelectDirection>
  by: ValueComparator | undefined
  triggerElement: Ref<HTMLElement | null>
  valueElement: Ref<HTMLElement | null>
  contentId: Ref<string>
  triggerPointerDownPosRef: Ref<{ x: number; y: number } | null>
  isEmptyModelValue: ComputedRef<boolean>
  options: Ref<SelectOptionRecord[]>
  textVersion: Ref<number>
  onOpenChange: (open: boolean) => void
  onValueChange: (value: any) => void
  addOption: (option: SelectOptionRecord) => void
  removeOption: (option: SelectOptionRecord) => void
  notifyOptionTextChange: () => void
  isSelectedValue: (value: any) => boolean
}

export interface SelectItemContextValue {
  value: any
  textId: Ref<string>
  textRef: Ref<HTMLElement | null>
  isSelected: ComputedRef<boolean>
  disabled: ComputedRef<boolean>
}

export interface SelectGroupContextValue {
  id: Ref<string>
}

export interface SelectContentContextValue {
  content: Ref<HTMLElement | null>
  viewport: Ref<HTMLElement | null>
  onViewportChange: (node: HTMLElement | null) => void
  selectedItem: Ref<HTMLElement | null>
  selectedItemText: Ref<HTMLElement | null>
  focusSelectedItem: () => void
  onItemLeave: () => void
  position: SelectPosition
  isPositioned: Ref<boolean>
  searchRef: Ref<string>
  /** True when items render into the hidden off-page holder while closed. */
  hidden?: boolean
}

const defaultSearch = ref('')
export const SelectContentDefaultContext: SelectContentContextValue = {
  content: ref(null),
  viewport: ref(null),
  onViewportChange: () => {},
  selectedItem: ref(null),
  selectedItemText: ref(null),
  focusSelectedItem: () => {},
  onItemLeave: () => {},
  position: 'item-aligned',
  isPositioned: ref(false),
  searchRef: defaultSearch,
  hidden: true,
}

export const SelectRootContext =
  createContext<SelectRootContextValue | null>(null)
export const SelectItemContext =
  createContext<SelectItemContextValue | null>(null)
export const SelectGroupContext =
  createContext<SelectGroupContextValue | null>(null)
export const SelectContentContext =
  createContext<SelectContentContextValue>(SelectContentDefaultContext)

export function useSelectRootContext(
  name = 'Select',
): SelectRootContextValue {
  const context = useContext(SelectRootContext)
  if (!context) {
    throw new Error(`[reka-ui] ${name} must be used inside SelectRoot.`)
  }
  return context
}

export function useSelectItemContext(
  name = 'Select',
): SelectItemContextValue {
  const context = useContext(SelectItemContext)
  if (!context) {
    throw new Error(`[reka-ui] ${name} must be used inside SelectItem.`)
  }
  return context
}

export function useSelectGroupContext(): SelectGroupContextValue | null {
  return useContext(SelectGroupContext)
}

export function useSelectContentContext(): SelectContentContextValue {
  return useContext(SelectContentContext)
}

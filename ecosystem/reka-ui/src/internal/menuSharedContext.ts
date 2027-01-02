import {
  computed,
  createContext,
  onBeforeUnmount,
  onMounted,
  ref,
  useContext,
} from 'actview'
import type { ComputedRef, Ref, WritableComputedRef } from 'actview'
import { isBrowser } from './dom'

export type MenuCheckedState = boolean | 'indeterminate'
export type MenuDirection = 'ltr' | 'rtl'

export interface MenuContextValue {
  open: ComputedRef<boolean>
  onOpenChange: (open: boolean) => void
  trigger: Ref<HTMLElement | null>
  triggerId: Ref<string>
  content: Ref<HTMLElement | null>
  contentId: Ref<string>
  generatedTriggerId: string
  generatedContentId: string
}

export interface MenuRootContextValue {
  dir: ComputedRef<MenuDirection>
  modal: ComputedRef<boolean>
  unmountOnHide: ComputedRef<boolean>
  onClose: () => void
  isUsingKeyboard: Ref<boolean>
}

export interface MenuActiveSubmenu {
  onOpenChange: (open: boolean) => void
  trigger: Ref<HTMLElement | null>
}

export interface MenuContentContextValue {
  contentElement: Ref<HTMLElement | null>
  highlightedElement: Ref<HTMLElement | null>
  activeSubmenu: Ref<MenuActiveSubmenu | null>
  /** Text that makes items treat Space as part of a search instead of selection. */
  searchRef: WritableComputedRef<string>
  filterElement: Ref<HTMLElement | null>
  onFilterElementChange: (element: HTMLElement | null) => void
  onKeydownNavigation: (event: KeyboardEvent) => void
  onKeydownEnter: (event: KeyboardEvent) => void
}

export interface MenuRadioGroupContextValue {
  modelValue: ComputedRef<any>
  onValueChange: (value: any) => void
}

export interface MenuItemIndicatorContextValue {
  modelValue: ComputedRef<MenuCheckedState>
}

export interface MenuGroupContextValue {
  id: Ref<string>
}

export const MenuContext = createContext<MenuContextValue | null>(null)
export const MenuRootContext = createContext<MenuRootContextValue | null>(null)
export const MenuContentContext = createContext<MenuContentContextValue | null>(
  null,
)
export const MenuRadioGroupContext =
  createContext<MenuRadioGroupContextValue | null>(null)
export const MenuItemIndicatorContext =
  createContext<MenuItemIndicatorContextValue | null>(null)
export const MenuGroupContext = createContext<MenuGroupContextValue | null>(
  null,
)

export function useMenuContext(name = 'Menu'): MenuContextValue {
  const context = useContext(MenuContext)
  if (!context) {
    throw new Error(`[reka-ui] ${name} must be used inside a menu root.`)
  }
  return context
}

export function useMenuRootContext(name = 'Menu'): MenuRootContextValue {
  const context = useContext(MenuRootContext)
  if (!context) {
    throw new Error(`[reka-ui] ${name} must be used inside a menu root.`)
  }
  return context
}

export function useMenuContentContext(
  name = 'MenuItem',
): MenuContentContextValue {
  const context = useContext(MenuContentContext)
  if (!context) {
    throw new Error(`[reka-ui] ${name} must be used inside a menu content.`)
  }
  return context
}

export function useOptionalMenuContentContext(): MenuContentContextValue | null {
  return useContext(MenuContentContext)
}

export function useMenuRadioGroupContext(
  name = 'MenuRadioItem',
): MenuRadioGroupContextValue {
  const context = useContext(MenuRadioGroupContext)
  if (!context) {
    throw new Error(`[reka-ui] ${name} must be used inside a menu radio group.`)
  }
  return context
}

export function useMenuItemIndicatorContext(): MenuItemIndicatorContextValue {
  const context = useContext(MenuItemIndicatorContext)
  return context ?? { modelValue: computed<MenuCheckedState>(() => false) }
}

export function useOptionalMenuGroupContext(): MenuGroupContextValue | null {
  return useContext(MenuGroupContext)
}

export function isIndeterminate(
  checked: MenuCheckedState | null | undefined,
): checked is 'indeterminate' {
  return checked === 'indeterminate'
}

export function getCheckedState(
  checked: MenuCheckedState,
): 'checked' | 'unchecked' | 'indeterminate' {
  if (isIndeterminate(checked)) return 'indeterminate'
  return checked ? 'checked' : 'unchecked'
}

export function getOpenState(open: boolean): 'open' | 'closed' {
  return open ? 'open' : 'closed'
}

export const SELECTION_KEYS = ['Enter', ' ']
export const SUB_OPEN_KEYS: Record<MenuDirection, string[]> = {
  ltr: [...SELECTION_KEYS, 'ArrowRight'],
  rtl: [...SELECTION_KEYS, 'ArrowLeft'],
}
export const SUB_CLOSE_KEYS: Record<MenuDirection, string[]> = {
  ltr: ['ArrowLeft'],
  rtl: ['ArrowRight'],
}

/**
 * A mouse pointer usually reports `mouse`; synthetic tests and older engines
 * may leave `pointerType` empty, which must still behave like a mouse.
 */
export function isMouseLikeEvent(event: PointerEvent): boolean {
  return !event.pointerType || event.pointerType === 'mouse'
}

export function isTouchOrPenEvent(event: PointerEvent): boolean {
  return event.pointerType === 'touch' || event.pointerType === 'pen'
}

const MENU_CONTENT_SELECTOR = '[data-menu-content]'

/**
 * Items belonging to this menu content. Items of a nested submenu that is
 * rendered inline (without a portal) are intentionally excluded.
 */
export function getEnabledMenuItems(content: HTMLElement): HTMLElement[] {
  if (!content) return []
  return Array.from(
    content.querySelectorAll<HTMLElement>('[data-menu-item]'),
  ).filter(
    (item) =>
      item.closest(MENU_CONTENT_SELECTOR) === content &&
      !item.hasAttribute('data-disabled') &&
      !item.hasAttribute('hidden'),
  )
}

export function getMenuItemText(item: HTMLElement): string {
  return (
    item.getAttribute('data-menu-text-value') ??
    item.textContent ??
    ''
  ).trim()
}

export function focusMenuItem(item: HTMLElement | null | undefined): void {
  if (!item) return
  try {
    item.focus({ preventScroll: true })
  } catch {
    item.focus()
  }
  if (typeof item.scrollIntoView === 'function') {
    item.scrollIntoView({ block: 'nearest' })
  }
}

export function getNextMenuItem(
  items: HTMLElement[],
  current: HTMLElement | null,
  direction: 'next' | 'prev',
  loop: boolean,
): HTMLElement | undefined {
  if (items.length === 0) return undefined
  const index = current ? items.indexOf(current) : -1
  if (direction === 'next') {
    if (index < 0) return items[0]
    if (index >= items.length - 1) return loop ? items[0] : undefined
    return items[index + 1]
  }
  if (index < 0) return items[items.length - 1]
  if (index <= 0) return loop ? items[items.length - 1] : undefined
  return items[index - 1]
}

/**
 * Shared keyboard-modality state. Menus focus their first item only when the
 * opener was the keyboard; pointer openings keep focus on the menu content.
 */
const isUsingKeyboard = ref(false)
let keyboardListenerUsers = 0

function handleDocumentKeyDown(): void {
  isUsingKeyboard.value = true
}

function handleDocumentPointerDown(): void {
  isUsingKeyboard.value = false
}

export function useMenuKeyboardModality(): Ref<boolean> {
  onMounted(() => {
    if (!isBrowser()) return
    keyboardListenerUsers++
    if (keyboardListenerUsers === 1) {
      // Capture so the modality is already correct when a trigger opens a menu
      // from its own keydown/pointerdown handler.
      document.addEventListener('keydown', handleDocumentKeyDown, true)
      document.addEventListener('pointerdown', handleDocumentPointerDown, true)
    }
  })
  onBeforeUnmount(() => {
    if (!isBrowser() || keyboardListenerUsers <= 0) return
    keyboardListenerUsers--
    if (keyboardListenerUsers === 0) {
      document.removeEventListener('keydown', handleDocumentKeyDown, true)
      document.removeEventListener(
        'pointerdown',
        handleDocumentPointerDown,
        true,
      )
    }
  })
  return isUsingKeyboard
}

export function useTypeaheadState() {
  const search = ref('')
  let timer: ReturnType<typeof setTimeout> | undefined
  const reset = (): void => {
    if (timer) clearTimeout(timer)
    timer = undefined
    search.value = ''
  }
  const push = (key: string): string => {
    search.value += key
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      search.value = ''
      timer = undefined
    }, 1000)
    return search.value
  }
  onBeforeUnmount(reset)
  return { search, push, reset }
}

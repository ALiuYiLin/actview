import {
  computed,
  defineComponent,
  nextTick,
  onBeforeUnmount,
  ref,
  shallowRef,
  Teleport,
  useId,
  watch,
} from 'actview'
import { createElement } from '@actview/jsx'
import type { VNodeChildren } from '@actview/jsx'
import { useDismissableLayer } from './dismissableLayer'
import {
  containsTarget,
  createCancelableEvent,
  focusElement,
  getActiveElement,
} from './dom'
import { useFocusScope } from './focusScope'
import { hideOthers } from './hideOthers'
import { acquireBodyScrollLock } from './layers'
import {
  MenuContext,
  MenuContentContext,
  MenuGroupContext,
  MenuItemIndicatorContext,
  MenuRadioGroupContext,
  MenuRootContext,
  SELECTION_KEYS,
  SUB_CLOSE_KEYS,
  SUB_OPEN_KEYS,
  focusMenuItem,
  getCheckedState,
  getEnabledMenuItems,
  getMenuItemText,
  getNextMenuItem,
  getOpenState,
  isIndeterminate,
  isMouseLikeEvent,
  useMenuContentContext,
  useMenuContext,
  useMenuKeyboardModality,
  useMenuItemIndicatorContext,
  useMenuRadioGroupContext,
  useMenuRootContext,
  useOptionalMenuContentContext,
  useOptionalMenuGroupContext,
  useTypeaheadState,
} from './menuSharedContext'
import type {
  MenuActiveSubmenu,
  MenuCheckedState,
  MenuContentContextValue,
  MenuContextValue,
  MenuDirection,
  MenuGroupContextValue,
  MenuItemIndicatorContextValue,
  MenuRadioGroupContextValue,
  MenuRootContextValue,
} from './menuSharedContext'
import { mergeEventHandlers, mergeStyle } from './merge'
import { PopperArrow, PopperContent, PopperRoot, usePopperAnchor } from './popper'
import type { PopperArrowProps, PopperContentProps } from './popper'
import { usePresence } from './presence'
import { Primitive } from './primitive'
import type { PrimitiveProps } from './primitive'
import { useControllableState } from './state'

// ---------------------------------------------------------------------------
// Root / sub state
// ---------------------------------------------------------------------------

export interface MenuRootScope {
  open: boolean
}

export interface MenuRootProps {
  open?: boolean
  defaultOpen?: boolean
  modal?: boolean
  dir?: MenuDirection
  unmountOnHide?: boolean
  onOpenChange?: (open: boolean) => void
  children?: VNodeChildren | ((scope: MenuRootScope) => any)
}

export const MenuRoot = defineComponent(function MenuRoot(props: MenuRootProps) {
  const open = useControllableState<boolean>({
    value: () => props.open,
    defaultValue: props.defaultOpen ?? false,
    onChange: (value) => props.onOpenChange?.(value),
  })
  const modal = computed(() => props.modal !== false)
  const dir = computed<MenuDirection>(() => (props.dir === 'rtl' ? 'rtl' : 'ltr'))
  const unmountOnHide = computed(() => props.unmountOnHide !== false)
  const isUsingKeyboard = useMenuKeyboardModality()

  const baseId = useId()
  const generatedTriggerId = `${baseId}-menu-trigger`
  const generatedContentId = `${baseId}-menu-content`
  const trigger = ref<HTMLElement | null>(null)
  const triggerId = ref(generatedTriggerId)
  const content = ref<HTMLElement | null>(null)
  const contentId = ref(generatedContentId)

  const menuContext: MenuContextValue = {
    open,
    onOpenChange: (value) => {
      open.value = value
    },
    trigger,
    triggerId,
    content,
    contentId,
    generatedTriggerId,
    generatedContentId,
  }
  const rootContext: MenuRootContextValue = {
    dir,
    modal,
    unmountOnHide,
    onClose: () => {
      open.value = false
    },
    isUsingKeyboard,
  }

  return () => {
    const children =
      typeof props.children === 'function'
        ? props.children({ open: open.value })
        : props.children
    return createElement(MenuRootContext.Provider, {
      value: rootContext,
      children: createElement(MenuContext.Provider, {
        value: menuContext,
        children: createElement(PopperRoot, { children }),
      }),
    })
  }
}, 'MenuRoot')

export interface MenuSubProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children?: any
}

export const MenuSub = defineComponent(function MenuSub(props: MenuSubProps) {
  const parentMenu = useMenuContext('MenuSub')
  useMenuRootContext('MenuSub')

  const open = useControllableState<boolean>({
    value: () => props.open,
    defaultValue: props.defaultOpen ?? false,
    onChange: (value) => props.onOpenChange?.(value),
  })

  const baseId = useId()
  const generatedTriggerId = `${baseId}-menu-sub-trigger`
  const generatedContentId = `${baseId}-menu-sub-content`
  const trigger = ref<HTMLElement | null>(null)
  const triggerId = ref(generatedTriggerId)
  const content = ref<HTMLElement | null>(null)
  const contentId = ref(generatedContentId)

  // A submenu never stays open while its parent menu is closed.
  watch(
    () => parentMenu.open.value,
    (parentOpen) => {
      if (!parentOpen) open.value = false
    },
    { immediate: true },
  )

  const menuContext: MenuContextValue = {
    open,
    onOpenChange: (value) => {
      open.value = value
    },
    trigger,
    triggerId,
    content,
    contentId,
    generatedTriggerId,
    generatedContentId,
  }

  return () =>
    createElement(MenuContext.Provider, {
      value: menuContext,
      children: createElement(PopperRoot, { children: props.children }),
    })
}, 'MenuSub')

// ---------------------------------------------------------------------------
// Content
// ---------------------------------------------------------------------------

export interface MenuContentProps
  extends Omit<PopperContentProps, 'role' | 'present' | 'contentElementRef' | 'onPlaced'> {
  forceMount?: boolean
  loop?: boolean
  spaceExtendsTypeahead?: boolean
  trapFocus?: boolean
  disableOutsidePointerEvents?: boolean
  hideOthers?: boolean
  restoreFocusTarget?: () => HTMLElement | null
  onOpenAutoFocus?: (event: Event) => void
  onCloseAutoFocus?: (event: Event) => void
  onEscapeKeyDown?: (event: KeyboardEvent) => void
  onPointerDownOutside?: (event: PointerEvent) => void
  onFocusOutside?: (event: FocusEvent) => void
  onInteractOutside?: (event: PointerEvent | FocusEvent) => void
}

const ARROW_NAVIGATION_KEYS = ['ArrowUp', 'ArrowDown', 'Home', 'End']

function findTypeaheadMatch(
  items: HTMLElement[],
  search: string,
  current: HTMLElement | null,
): HTMLElement | undefined {
  if (!search) return undefined
  const repeated = search.length > 1 && Array.from(search).every((char) => char === search[0])
  const normalized = repeated ? search[0] : search
  const currentIndex = current ? items.indexOf(current) : -1
  const rotated = items.map(
    (_, index) => items[(Math.max(currentIndex, 0) + index) % items.length],
  )
  const candidates = normalized.length === 1
    ? rotated.filter((item) => item !== current)
    : rotated
  return candidates.find((item) =>
    getMenuItemText(item).toLowerCase().startsWith(normalized.toLowerCase()),
  )
}

export const MenuContent = defineComponent(function MenuContent(props: MenuContentProps) {
  const menu = useMenuContext('MenuContent')
  const root = useMenuRootContext('MenuContent')
  const contentElement = ref<HTMLElement | null>(null)
  const highlightedElement = ref<HTMLElement | null>(null)
  const activeSubmenu = shallowRef<MenuActiveSubmenu | null>(null)
  const filterElement = ref<HTMLElement | null>(null)
  const filterText = ref('')
  const typeahead = useTypeaheadState()

  const searchRef = computed<string>({
    get: () =>
      (props.spaceExtendsTypeahead === true && typeahead.search.value) ||
      filterText.value,
    set: (value: string) => {
      filterText.value = value
    },
  })

  const modalTrapFocus = computed(() => props.trapFocus ?? root.modal.value)
  const pointerBlocked = computed(
    () => props.disableOutsidePointerEvents ?? root.modal.value,
  )

  function navigate(event: KeyboardEvent, focus: boolean): HTMLElement | undefined {
    const content = contentElement.value
    if (!content) return undefined
    const items = getEnabledMenuItems(content)
    if (items.length === 0) return undefined
    const current =
      (highlightedElement.value || (getActiveElement(content.ownerDocument) as HTMLElement | null))
    let target: HTMLElement | undefined
    if (event.key === 'Home') target = items[0]
    else if (event.key === 'End') target = items[items.length - 1]
    else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      target = getNextMenuItem(
        items,
        current && items.includes(current) ? current : null,
        event.key === 'ArrowDown' ? 'next' : 'prev',
        props.loop === true,
      )
    }
    if (target && focus) {
      focusMenuItem(target)
    }
    return target
  }

  const contentContext: MenuContentContextValue = {
    contentElement,
    highlightedElement,
    activeSubmenu,
    searchRef,
    filterElement,
    onFilterElementChange: (element) => {
      filterElement.value = element
    },
    onKeydownNavigation: (event) => {
      event.preventDefault()
      // A filter field keeps DOM focus and only moves the active item; the
      // highlighted item is announced through aria-activedescendant.
      const target = navigate(event, false)
      if (!target) return
      highlightedElement.value = target
      if (typeof target.scrollIntoView === 'function') {
        target.scrollIntoView({ block: 'nearest' })
      }
    },
    onKeydownEnter: () => {
      highlightedElement.value?.click()
    },
  }

  function handleTypeahead(event: KeyboardEvent): void {
    const content = contentElement.value
    if (!content) return
    const search = typeahead.push(event.key)
    const items = getEnabledMenuItems(content)
    const match = findTypeaheadMatch(items, search, highlightedElement.value)
    if (match) {
      focusMenuItem(match)
      highlightedElement.value = match
    }
  }

  function handleKeyDown(event: KeyboardEvent): void {
    if (event.defaultPrevented) return
    const content = contentElement.value
    if (!content) return
    const target = event.target as HTMLElement | null
    if (!target || target.closest('[data-menu-content]') !== content) return
    const tag = target.tagName.toLowerCase()
    const isTextField = tag === 'input' || tag === 'textarea' || target.isContentEditable
    if (event.key === 'Tab' && root.modal.value) {
      // A modal menu owns the Tab key, including in submenus and filter fields.
      event.preventDefault()
      return
    }
    if (isTextField) return
    const isModifierKey = event.ctrlKey || event.altKey || event.metaKey

    if (ARROW_NAVIGATION_KEYS.includes(event.key)) {
      event.preventDefault()
      navigate(event, true)
      return
    }

    if (event.key === ' ' || event.code === 'Space') {
      // With `spaceExtendsTypeahead`, Space continues a multi-word search.
      // Otherwise it is a selection key and handled by the focused item.
      if (props.spaceExtendsTypeahead !== true) return
      const items = getEnabledMenuItems(content)
      const isOnItem = target === content || items.includes(target)
      if (typeahead.search.value === '' || !isOnItem) return
      event.preventDefault()
      handleTypeahead(event)
      return
    }

    if (isModifierKey || event.key.length !== 1) return
    event.preventDefault()
    handleTypeahead(event)
  }

  function handleBlur(event: FocusEvent): void {
    const content = contentElement.value
    const next = event.relatedTarget as Node | null
    if (content && next && content.contains(next)) return
    typeahead.reset()
  }

  // Keep DOM registration in sync so parents/triggers can reference this content.
  watch(
    contentElement,
    (element) => {
      menu.content.value = element
    },
    { immediate: true, flush: 'sync' },
  )
  onBeforeUnmount(() => {
    if (menu.content.value === contentElement.value) menu.content.value = null
    typeahead.reset()
  })

  watch(
    () => menu.open.value,
    (open) => {
      if (open) return
      highlightedElement.value = null
      activeSubmenu.value = null
      typeahead.reset()
    },
    { flush: 'sync' },
  )
  watch(
    () => menu.open.value,
    (open) => {
      if (!open) filterText.value = ''
    },
    { flush: 'sync' },
  )

  // Moving the highlight to another item of this menu closes an open submenu.
  watch(
    highlightedElement,
    (element) => {
      const active = activeSubmenu.value
      if (!active) return
      if (element === null || element === undefined) return
      if (element === active.trigger.value) return
      active.onOpenChange(false)
      activeSubmenu.value = null
    },
    { flush: 'sync' },
  )

  const resolvedId = computed(() => props.id ?? menu.contentId.value)
  watch(
    resolvedId,
    (id) => {
      menu.contentId.value = id
    },
    { immediate: true, flush: 'sync' },
  )
  onBeforeUnmount(() => {
    if (menu.contentId.value === resolvedId.value) {
      menu.contentId.value = menu.generatedContentId
    }
  })

  const presence = usePresence(() => menu.open.value, contentElement)

  const dismissable = useDismissableLayer({
    element: contentElement,
    present: () => menu.open.value,
    disableOutsidePointerEvents: () => pointerBlocked.value,
    trackFocusOutside: () => true,
    isPointerDownIgnored: (event) => containsTarget(menu.trigger.value, event.target),
    isFocusOutsideIgnored: (event) => {
      if (containsTarget(menu.trigger.value, event.target)) return true
      // Menubar triggers are all part of the same focus scope: moving focus
      // between them switches menus instead of dismissing the open one.
      const menubar = menu.trigger.value?.closest('[role="menubar"]')
      return !!menubar && containsTarget(menubar, event.target)
    },
    onEscapeKeyDown: (event) => {
      props.onEscapeKeyDown?.(event)
    },
    onPointerDownOutside: (event) => {
      props.onPointerDownOutside?.(event)
    },
    onFocusOutside: (event) => {
      props.onFocusOutside?.(event)
      if (root.modal.value) event.preventDefault()
    },
    onInteractOutside: (event) => {
      props.onInteractOutside?.(event)
    },
    onDismiss: () => {
      menu.onOpenChange(false)
    },
  })

  useFocusScope({
    element: contentElement,
    present: () => menu.open.value,
    trapped: () => modalTrapFocus.value,
    loop: () => modalTrapFocus.value,
    isTop: dismissable.isTop,
    autoFocus: () => true,
    restoreFocus: () => true,
    restoreFocusTarget: () => props.restoreFocusTarget?.() ?? null,
    onMountAutoFocus: (event) => {
      props.onOpenAutoFocus?.(event)
      if (event.defaultPrevented) return
      const element = contentElement.value
      if (!element) return
      // Focus the content first and let the first item take over only for
      // keyboard openings, matching the menu focus contract.
      event.preventDefault()
      focusElement(element)
      if (root.isUsingKeyboard.value) {
        const first = getEnabledMenuItems(element)[0]
        if (first) focusElement(first)
      }
    },
    onUnmountAutoFocus: (event) => {
      props.onCloseAutoFocus?.(event)
    },
  })

  // Modal menus keep the page from scrolling and hide siblings from assistive
  // technology. Submenu contents inherit their parent's modal state instead.
  watch(
    [() => menu.open.value, contentElement, () => pointerBlocked.value, () => props.hideOthers !== false],
    ([open, element, blocked, hide], _old, onCleanup) => {
      if (!open || !element || !blocked || !hide) return
      onCleanup(hideOthers(element))
    },
    { immediate: true, flush: 'post' },
  )
  watch(
    [() => menu.open.value, contentElement, () => pointerBlocked.value],
    ([open, element, blocked], _old, onCleanup) => {
      if (!open || !element || !blocked) return
      onCleanup(acquireBodyScrollLock(element.ownerDocument))
    },
    { immediate: true, flush: 'post' },
  )

  return () => {
    const shouldRender =
      props.forceMount === true ||
      root.unmountOnHide.value === false ||
      presence.mounted.value
    if (!shouldRender) return null
    const visible =
      props.forceMount === true || menu.open.value || presence.leaving.value
    const {
      forceMount: _forceMount,
      loop: _loop,
      spaceExtendsTypeahead: _spaceExtendsTypeahead,
      trapFocus: _trapFocus,
      disableOutsidePointerEvents: _disableOutsidePointerEvents,
      hideOthers: _hideOthers,
      restoreFocusTarget: _restoreFocusTarget,
      onOpenAutoFocus: _onOpenAutoFocus,
      onCloseAutoFocus: _onCloseAutoFocus,
      onEscapeKeyDown: _onEscapeKeyDown,
      onPointerDownOutside: _onPointerDownOutside,
      onFocusOutside: _onFocusOutside,
      onInteractOutside: _onInteractOutside,
      onKeyDown,
      id: _id,
      role: _role,
      dir = root.dir.value,
      style,
      children,
      ...rest
    } = props

    const contentNode = (
      <PopperContent
        {...rest}
        contentElementRef={contentElement}
        present={props.forceMount === true || menu.open.value}
        id={resolvedId.value}
        role="menu"
        aria-orientation="vertical"
        aria-labelledby={
          (rest['aria-labelledby'] as string | undefined) ??
          menu.triggerId.value
        }
        data-menu-content=""
        data-reka-menu-content=""
        data-state={getOpenState(menu.open.value)}
        tabIndex={props.tabIndex ?? -1}
        hidden={!visible}
        dir={dir}
        style={mergeStyle(style, {
          pointerEvents:
            menu.open.value && (pointerBlocked.value || root.modal.value)
              ? 'auto'
              : undefined,
        })}
        onKeyDown={mergeEventHandlers(onKeyDown, handleKeyDown)}
        onBlur={mergeEventHandlers(props.onBlur, handleBlur)}
      >
        {children}
      </PopperContent>
    )
    return createElement(MenuContentContext.Provider, {
      value: contentContext,
      children: contentNode,
    })
  }
}, 'MenuContent')

// ---------------------------------------------------------------------------
// Items
// ---------------------------------------------------------------------------

export interface MenuItemProps extends PrimitiveProps {
  disabled?: boolean
  textValue?: string
  onSelect?: (event: Event) => void
  children?: any
}

export const MenuItem = defineComponent(function MenuItem(props: MenuItemProps) {
  const rootContext = useMenuRootContext('MenuItem')
  const contentContext = useMenuContentContext('MenuItem')
  const generatedId = useId()
  const resolvedId = computed(() => props.id ?? `${generatedId}-menu-item`)
  const elementRef = ref<HTMLElement | null>(null)
  const isFocused = ref(false)
  const isHighlighted = computed(
    () =>
      contentContext.highlightedElement.value === elementRef.value ||
      isFocused.value,
  )

  function handleSelect(): void {
    if (props.disabled === true) return
    const event = createCancelableEvent('menu.itemSelect')
    props.onSelect?.(event)
    if (event.defaultPrevented) return
    rootContext.onClose()
  }

  function handleClick(event: MouseEvent): void {
    if (event.defaultPrevented || props.disabled === true) return
    handleSelect()
  }

  function handlePointerMove(event: PointerEvent): void {
    if (event.defaultPrevented || props.disabled === true) return
    if (!isMouseLikeEvent(event)) return
    const element = elementRef.value
    if (!element) return
    const active = getActiveElement(element.ownerDocument)
    const activeTag = active?.tagName.toLowerCase()
    if (active && active !== element && (activeTag === 'input' || activeTag === 'textarea')) {
      // A filter field keeps focus while the pointer highlights an item.
      contentContext.highlightedElement.value = element
      return
    }
    contentContext.highlightedElement.value = element
    focusElement(element)
  }

  function handlePointerLeave(event: PointerEvent): void {
    if (event.defaultPrevented || !isMouseLikeEvent(event)) return
    const element = elementRef.value
    if (!element) return
    void nextTick(() => {
      if (contentContext.highlightedElement.value === element) {
        contentContext.highlightedElement.value = null
      }
    })
  }

  function handleFocus(event: FocusEvent): void {
    if (event.defaultPrevented || props.disabled === true) return
    const element = elementRef.value
    isFocused.value = true
    if (element) contentContext.highlightedElement.value = element
  }

  function handleBlur(event: FocusEvent): void {
    if (event.defaultPrevented) return
    isFocused.value = false
  }

  function handleKeyDown(event: KeyboardEvent): void {
    if (event.defaultPrevented || props.disabled === true) return
    if (!SELECTION_KEYS.includes(event.key)) return
    if (event.key !== 'Enter' && contentContext.searchRef.value !== '') return
    event.preventDefault()
    handleSelect()
  }

  return () => {
    const {
      as = 'div',
      asChild = false,
      disabled,
      textValue,
      onSelect: _onSelect,
      id: _id,
      role = 'menuitem',
      children,
      onClick,
      onKeyDown,
      onFocus,
      onBlur,
      onPointerMove,
      onPointerLeave,
      style,
      ...rest
    } = props
    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        elementRef={elementRef}
        id={resolvedId.value}
        role={role}
        tabIndex={-1}
        data-menu-item=""
        data-reka-collection-item=""
        data-menu-text-value={textValue}
        data-highlighted={isHighlighted.value ? '' : undefined}
        data-disabled={disabled === true ? '' : undefined}
        aria-disabled={disabled === true ? true : undefined}
        disabled={disabled === true ? true : undefined}
        style={style}
        onClick={mergeEventHandlers(onClick, handleClick)}
        onKeyDown={mergeEventHandlers(onKeyDown, handleKeyDown)}
        onFocus={mergeEventHandlers(onFocus, handleFocus)}
        onBlur={mergeEventHandlers(onBlur, handleBlur)}
        onPointerMove={mergeEventHandlers(onPointerMove, handlePointerMove)}
        onPointerLeave={mergeEventHandlers(onPointerLeave, handlePointerLeave)}
      >
        {children}
      </Primitive>
    )
  }
}, 'MenuItem')

export interface MenuCheckboxItemScope {
  checked: MenuCheckedState
  modelValue: MenuCheckedState
}

export interface MenuCheckboxItemProps extends PrimitiveProps {
  modelValue?: MenuCheckedState
  disabled?: boolean
  textValue?: string
  onUpdateModelValue?: (value: boolean) => void
  onSelect?: (event: Event) => void
  children?: VNodeChildren | ((scope: MenuCheckboxItemScope) => any)
}

export const MenuCheckboxItem = defineComponent(function MenuCheckboxItem(
  props: MenuCheckboxItemProps,
) {
  const modelValue = useControllableState<MenuCheckedState>({
    value: () => props.modelValue,
    defaultValue: false,
    onChange: (value) => {
      props.onUpdateModelValue?.(value === true)
    },
  })
  const indicatorContext: MenuItemIndicatorContextValue = {
    modelValue,
  }
  function handleSelect(event: Event): void {
    props.onSelect?.(event)
    if (isIndeterminate(modelValue.value)) modelValue.value = true
    else modelValue.value = !modelValue.value
  }

  return () => {
    const {
      as = 'div',
      asChild = false,
      modelValue: _modelValue,
      disabled,
      textValue,
      onUpdateModelValue: _onUpdateModelValue,
      onSelect: _onSelect,
      children,
      ...rest
    } = props
    const scope: MenuCheckboxItemScope = {
      checked: modelValue.value,
      modelValue: modelValue.value,
    }
    const renderedChildren =
      typeof children === 'function' ? children(scope) : children
    return (
      <MenuItem
        {...rest}
        as={as}
        asChild={asChild}
        disabled={disabled}
        textValue={textValue}
        role="menuitemcheckbox"
        aria-checked={isIndeterminate(modelValue.value) ? 'mixed' : modelValue.value}
        data-state={getCheckedState(modelValue.value)}
        onSelect={handleSelect}
      >
        <MenuItemIndicatorContext.Provider value={indicatorContext}>
          {renderedChildren}
        </MenuItemIndicatorContext.Provider>
      </MenuItem>
    )
  }
}, 'MenuCheckboxItem')

export interface MenuRadioGroupScope {
  modelValue: any
}

export interface MenuRadioGroupProps extends PrimitiveProps {
  modelValue?: any
  defaultValue?: any
  onUpdateModelValue?: (value: any) => void
  children?: VNodeChildren | ((scope: MenuRadioGroupScope) => any)
}

export const MenuRadioGroup = defineComponent(function MenuRadioGroup(
  props: MenuRadioGroupProps,
) {
  const modelValue = useControllableState<any>({
    value: () => props.modelValue,
    defaultValue: props.defaultValue ?? '',
    onChange: (value) => props.onUpdateModelValue?.(value),
  })
  const context: MenuRadioGroupContextValue = {
    modelValue,
    onValueChange: (value) => {
      modelValue.value = value
    },
  }

  return () => {
    const {
      as = 'div',
      asChild = false,
      modelValue: _modelValue,
      defaultValue: _defaultValue,
      onUpdateModelValue: _onUpdateModelValue,
      children,
      ...rest
    } = props
    const renderedChildren =
      typeof children === 'function'
        ? children({ modelValue: modelValue.value })
        : children
    return (
      <MenuGroup as={as} asChild={asChild} {...rest}>
        <MenuRadioGroupContext.Provider value={context}>
          {renderedChildren}
        </MenuRadioGroupContext.Provider>
      </MenuGroup>
    )
  }
}, 'MenuRadioGroup')

export interface MenuRadioItemScope {
  checked: boolean
}

export interface MenuRadioItemProps extends PrimitiveProps {
  value: any
  disabled?: boolean
  textValue?: string
  onSelect?: (event: Event) => void
  children?: VNodeChildren | ((scope: MenuRadioItemScope) => any)
}

export const MenuRadioItem = defineComponent(function MenuRadioItem(
  props: MenuRadioItemProps,
) {
  const radioGroup = useMenuRadioGroupContext('MenuRadioItem')
  const checked = computed(() => radioGroup.modelValue.value === props.value)
  const indicatorContext: MenuItemIndicatorContextValue = {
    modelValue: checked as unknown as MenuItemIndicatorContextValue['modelValue'],
  }
  function handleSelect(event: Event): void {
    props.onSelect?.(event)
    radioGroup.onValueChange(props.value)
  }

  return () => {
    const {
      value: _value,
      disabled,
      textValue,
      onSelect: _onSelect,
      children,
      as = 'div',
      asChild = false,
      ...rest
    } = props
    const renderedChildren =
      typeof children === 'function' ? children({ checked: checked.value }) : children
    return (
      <MenuItem
        {...rest}
        as={as}
        asChild={asChild}
        disabled={disabled}
        textValue={textValue}
        role="menuitemradio"
        aria-checked={checked.value}
        data-state={getCheckedState(checked.value)}
        onSelect={handleSelect}
      >
        <MenuItemIndicatorContext.Provider value={indicatorContext}>
          {renderedChildren}
        </MenuItemIndicatorContext.Provider>
      </MenuItem>
    )
  }
}, 'MenuRadioItem')

export interface MenuItemIndicatorProps extends PrimitiveProps {
  forceMount?: boolean
}

export const MenuItemIndicator = defineComponent(function MenuItemIndicator(
  props: MenuItemIndicatorProps,
) {
  const indicator = useMenuItemIndicatorContext()
  const elementRef = ref<HTMLElement | null>(null)
  const shown = computed(
    () =>
      props.forceMount === true ||
      isIndeterminate(indicator.modelValue.value) ||
      indicator.modelValue.value === true,
  )
  const presence = usePresence(() => shown.value, elementRef)

  return () => {
    if (props.forceMount !== true && !presence.mounted.value) return null
    const {
      as = 'span',
      asChild = false,
      forceMount: _forceMount,
      children,
      ...rest
    } = props
    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        elementRef={elementRef}
        data-state={getCheckedState(indicator.modelValue.value)}
      >
        {children}
      </Primitive>
    )
  }
}, 'MenuItemIndicator')

// ---------------------------------------------------------------------------
// Groups, labels, separators, arrows and portals
// ---------------------------------------------------------------------------

export interface MenuGroupProps extends PrimitiveProps {
  children?: any
}

export const MenuGroup = defineComponent(function MenuGroup(props: MenuGroupProps) {
  const id = ref(`${useId()}-menu-group`)
  const context: MenuGroupContextValue = { id }

  return () => {
    const { as = 'div', asChild = false, id: ownId, style, children, ...rest } = props
    return createElement(MenuGroupContext.Provider, {
      value: context,
      children: (
        <Primitive
          {...rest}
          as={as}
          asChild={asChild}
          id={ownId}
          role="group"
          aria-labelledby={context.id.value}
          style={style}
        >
          {children}
        </Primitive>
      ),
    })
  }
}, 'MenuGroup')

export interface MenuLabelProps extends PrimitiveProps {
  children?: any
}

export const MenuLabel = defineComponent(function MenuLabel(props: MenuLabelProps) {
  const group = useOptionalMenuGroupContext()
  const resolvedId = computed(() => props.id ?? group?.id.value)
  watch(
    resolvedId,
    (id) => {
      if (group && id) group.id.value = id
    },
    { immediate: true, flush: 'sync' },
  )

  return () => {
    const { as = 'div', asChild = false, id: _id, style, children, ...rest } = props
    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        id={resolvedId.value}
        style={style}
      >
        {children}
      </Primitive>
    )
  }
}, 'MenuLabel')

export interface MenuSeparatorProps extends PrimitiveProps {
  children?: any
}

export const MenuSeparator = defineComponent(function MenuSeparator(
  props: MenuSeparatorProps,
) {
  return () => {
    const { as = 'div', asChild = false, children, ...rest } = props
    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        role="separator"
        aria-orientation="horizontal"
      >
        {children}
      </Primitive>
    )
  }
}, 'MenuSeparator')

export interface MenuArrowProps extends PopperArrowProps {
  children?: any
}

export const MenuArrow = defineComponent(function MenuArrow(props: MenuArrowProps) {
  return () => <PopperArrow {...props} />
}, 'MenuArrow')

export interface MenuPortalProps {
  to?: string | Element | null
  disabled?: boolean
  children?: any
}

export const MenuPortal = defineComponent(function MenuPortal(props: MenuPortalProps) {
  return () => (
    <Teleport to={props.disabled ? null : (props.to ?? 'body')}>
      {props.children}
    </Teleport>
  )
}, 'MenuPortal')

// ---------------------------------------------------------------------------
// Submenu trigger and content
// ---------------------------------------------------------------------------

export interface MenuSubTriggerProps extends PrimitiveProps {
  disabled?: boolean
  textValue?: string
  graceDuration?: number
  children?: any
}

export const MenuSubTrigger = defineComponent(function MenuSubTrigger(
  props: MenuSubTriggerProps,
) {
  const menu = useMenuContext('MenuSubTrigger')
  const root = useMenuRootContext('MenuSubTrigger')
  const parentContent = useMenuContentContext('MenuSubTrigger')
  const elementRef = ref<HTMLElement | null>(null)
  const resolvedId = computed(() => props.id ?? menu.triggerId.value)
  const open = computed(() => menu.open.value)
  const isFocused = ref(false)
  let openTimer: ReturnType<typeof setTimeout> | undefined

  usePopperAnchor(elementRef)

  watch(
    resolvedId,
    (id) => {
      menu.triggerId.value = id
    },
    { immediate: true, flush: 'sync' },
  )
  watch(
    elementRef,
    (element) => {
      menu.trigger.value = element
    },
    { immediate: true, flush: 'sync' },
  )
  onBeforeUnmount(() => {
    if (openTimer) clearTimeout(openTimer)
    if (menu.trigger.value === elementRef.value) menu.trigger.value = null
    if (parentContent.activeSubmenu.value?.trigger === menu.trigger) {
      parentContent.activeSubmenu.value = null
    }
    if (menu.triggerId.value === resolvedId.value) {
      menu.triggerId.value = menu.generatedTriggerId
    }
  })

  watch(
    open,
    (isOpen) => {
      if (openTimer) {
        clearTimeout(openTimer)
        openTimer = undefined
      }
      if (isOpen) {
        parentContent.activeSubmenu.value = {
          onOpenChange: menu.onOpenChange,
          trigger: menu.trigger,
        }
      } else if (parentContent.activeSubmenu.value?.trigger === menu.trigger) {
        parentContent.activeSubmenu.value = null
      }
    },
    { flush: 'sync' },
  )

  function handleClick(event: MouseEvent): void {
    if (props.disabled === true || event.defaultPrevented) return
    if (!menu.open.value) {
      focusElement(elementRef.value)
      menu.onOpenChange(true)
    }
  }

  function handlePointerMove(event: PointerEvent): void {
    if (props.disabled === true || event.defaultPrevented) return
    if (!isMouseLikeEvent(event)) return
    const element = elementRef.value
    if (!element) return
    parentContent.highlightedElement.value = element
    focusElement(element)
    if (!menu.open.value && !openTimer) {
      openTimer = setTimeout(() => {
        openTimer = undefined
        if (!menu.open.value) menu.onOpenChange(true)
      }, 100)
    }
  }

  function handlePointerLeave(event: PointerEvent): void {
    if (!isMouseLikeEvent(event)) return
    if (openTimer) {
      clearTimeout(openTimer)
      openTimer = undefined
    }
    const element = elementRef.value
    void nextTick(() => {
      if (parentContent.highlightedElement.value === element) {
        parentContent.highlightedElement.value = null
      }
    })
  }

  function handleFocus(event: FocusEvent): void {
    if (props.disabled === true || event.defaultPrevented) return
    isFocused.value = true
    if (elementRef.value) parentContent.highlightedElement.value = elementRef.value
  }

  function handleBlur(event: FocusEvent): void {
    if (event.defaultPrevented) return
    isFocused.value = false
  }

  function handleKeyDown(event: KeyboardEvent): void {
    if (props.disabled === true || event.defaultPrevented) return
    if (parentContent.searchRef.value !== '' && event.key === ' ') return
    if (!SUB_OPEN_KEYS[root.dir.value].includes(event.key)) return
    event.preventDefault()
    menu.onOpenChange(true)
  }

  return () => {
    const {
      as = 'div',
      asChild = false,
      disabled,
      textValue,
      graceDuration: _graceDuration,
      id: _id,
      children,
      onClick,
      onKeyDown,
      onFocus,
      onBlur,
      onPointerMove,
      onPointerLeave,
      style,
      ...rest
    } = props
    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        elementRef={elementRef}
        id={resolvedId.value}
        role="menuitem"
        tabIndex={-1}
        aria-haspopup="menu"
        aria-expanded={menu.open.value}
        aria-controls={menu.open.value ? menu.contentId.value : undefined}
        aria-disabled={disabled === true ? true : undefined}
        disabled={disabled === true ? true : undefined}
        data-menu-item=""
        data-reka-collection-item=""
        data-menu-sub-trigger=""
        data-menu-text-value={textValue}
        data-state={getOpenState(menu.open.value)}
        data-disabled={disabled === true ? '' : undefined}
        data-highlighted={
          parentContent.highlightedElement.value === elementRef.value ||
          isFocused.value
            ? ''
            : undefined
        }
        style={style}
        onClick={mergeEventHandlers(onClick, handleClick)}
        onKeyDown={mergeEventHandlers(onKeyDown, handleKeyDown)}
        onFocus={mergeEventHandlers(onFocus, handleFocus)}
        onBlur={mergeEventHandlers(onBlur, handleBlur)}
        onPointerMove={mergeEventHandlers(onPointerMove, handlePointerMove)}
        onPointerLeave={mergeEventHandlers(onPointerLeave, handlePointerLeave)}
      >
        {children}
      </Primitive>
    )
  }
}, 'MenuSubTrigger')

export interface MenuSubContentProps
  extends Omit<
    MenuContentProps,
    'trapFocus' | 'disableOutsidePointerEvents' | 'hideOthers' | 'side' | 'align'
  > {
  forceMount?: boolean
}

export const MenuSubContent = defineComponent(function MenuSubContent(
  props: MenuSubContentProps,
) {
  const menu = useMenuContext('MenuSubContent')
  const root = useMenuRootContext('MenuSubContent')
  const parentContent = useOptionalMenuContentContext()

  function handleCloseKey(event: KeyboardEvent): void {
    if (event.defaultPrevented) return
    const content = event.currentTarget as HTMLElement | null
    const target = event.target as HTMLElement | null
    if (!content || !target) return
    if (target.closest('[data-menu-content]') !== content) return
    if (!SUB_CLOSE_KEYS[root.dir.value].includes(event.key)) return
    event.preventDefault()
    menu.onOpenChange(false)
    const trigger = menu.trigger.value
    if (parentContent) parentContent.highlightedElement.value = trigger
    focusMenuItem(trigger)
  }

  function handleEscapeKeyDown(event: KeyboardEvent): void {
    props.onEscapeKeyDown?.(event)
    if (event.defaultPrevented) return
    // Escape closes the entire menu, not only this submenu.
    root.onClose()
    event.preventDefault()
  }

  function handleCloseAutoFocus(event: Event): void {
    props.onCloseAutoFocus?.(event)
    // Subs restore focus explicitly (arrow key) or through the root menu.
    event.preventDefault()
  }

  return () => {
    const {
      forceMount,
      children,
      onKeyDown,
      onEscapeKeyDown: _onEscapeKeyDown,
      onCloseAutoFocus: _onCloseAutoFocus,
      ...rest
    } = props
    return (
      <MenuContent
        {...rest}
        forceMount={forceMount}
        align="start"
        side={root.dir.value === 'rtl' ? 'left' : 'right'}
        trapFocus={false}
        disableOutsidePointerEvents={false}
        hideOthers={false}
        aria-labelledby={menu.triggerId.value}
        onKeyDown={mergeEventHandlers(onKeyDown, handleCloseKey)}
        onEscapeKeyDown={handleEscapeKeyDown}
        onCloseAutoFocus={handleCloseAutoFocus}
      >
        {children}
      </MenuContent>
    )
  }
}, 'MenuSubContent')

import {
  computed,
  createContext,
  onBeforeUnmount,
  ref,
  useContext,
  useId,
  watch,
} from 'actview'
import type { ComputedRef, Ref } from 'actview'
import type { VNodeChildren } from '@actview/jsx'
import { focusElement } from '../internal/dom'
import { mergeEventHandlers, mergeStyle } from '../internal/merge'
import {
  MenuArrow,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuItemIndicator,
  MenuLabel,
  MenuPortal,
  MenuRadioGroup,
  MenuRadioItem,
  MenuRoot,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
} from '../internal/menuSharedParts'
import type {
  MenuArrowProps,
  MenuCheckboxItemProps,
  MenuContentProps,
  MenuGroupProps,
  MenuItemIndicatorProps,
  MenuItemProps,
  MenuLabelProps,
  MenuPortalProps,
  MenuRadioGroupProps,
  MenuRadioItemProps,
  MenuSeparatorProps,
  MenuSubContentProps,
  MenuSubProps,
  MenuSubTriggerProps,
} from '../internal/menuSharedParts'
import { useMenuContext } from '../internal/menuSharedContext'
import type { MenuDirection } from '../internal/menuSharedContext'
import { usePopperAnchor } from '../internal/popper'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { RovingFocusGroup, useRovingFocusItem } from '../internal/rovingFocus'
import { useControllableState } from '../internal/state'

// ---------------------------------------------------------------------------
// Root
// ---------------------------------------------------------------------------

export interface MenubarRootContextValue {
  modelValue: ComputedRef<string>
  dir: ComputedRef<MenuDirection>
  loop: ComputedRef<boolean>
  unmountOnHide: ComputedRef<boolean>
  orientation: ComputedRef<'horizontal' | 'vertical'>
  onMenuOpen: (value: string) => void
  onMenuClose: () => void
  onMenuToggle: (value: string) => void
}

export const MenubarRootContext = createContext<MenubarRootContextValue | null>(
  null,
)

export function useMenubarRootContext(
  name = 'Menubar',
): MenubarRootContextValue {
  const context = useContext(MenubarRootContext)
  if (!context) {
    throw new Error(`[reka-ui] ${name} must be used inside MenubarRoot.`)
  }
  return context
}

export interface MenubarRootScope {
  modelValue: string
}

export interface MenubarRootProps extends PrimitiveProps {
  /** The controlled value of the menu that is open. */
  modelValue?: string
  defaultValue?: string
  onUpdateModelValue?: (value: string) => void
  dir?: MenuDirection
  loop?: boolean
  unmountOnHide?: boolean
  /** Extends the horizontal menubar with a vertical roving orientation. */
  orientation?: 'horizontal' | 'vertical'
  children?: VNodeChildren | ((scope: MenubarRootScope) => any)
}

export function MenubarRoot(props: MenubarRootProps) {
  const {
    as = 'div',
    asChild = false,
    modelValue: _modelValue,
    defaultValue: _defaultValue,
    onUpdateModelValue: _onUpdateModelValue,
    dir: _dir,
    loop: _loop,
    unmountOnHide: _unmountOnHide,
    orientation: _orientation,
    style,
    children,
    ...rest
  } = props
  const modelValue = useControllableState<string>({
    value: () => props.modelValue,
    defaultValue: props.defaultValue ?? '',
    onChange: (value) => props.onUpdateModelValue?.(value),
  })
  const dir = computed<MenuDirection>(() =>
    props.dir === 'rtl' ? 'rtl' : 'ltr',
  )
  const loop = computed(() => props.loop === true)
  const unmountOnHide = computed(() => props.unmountOnHide !== false)
  const orientation = computed<'horizontal' | 'vertical'>(() =>
    props.orientation === 'vertical' ? 'vertical' : 'horizontal',
  )
  const currentTabStopId = ref<string | null>(null)

  const context: MenubarRootContextValue = {
    modelValue,
    dir,
    loop,
    unmountOnHide,
    orientation,
    onMenuOpen: (value) => {
      modelValue.value = value
      currentTabStopId.value = value
    },
    onMenuClose: () => {
      modelValue.value = ''
    },
    onMenuToggle: (value) => {
      modelValue.value = modelValue.value ? '' : value
      currentTabStopId.value = value
    },
  }

  return (
    <MenubarRootContext.Provider value={context}>
      <RovingFocusGroup
        {...rest}
        as={as}
        asChild={asChild}
        role="menubar"
        aria-orientation={orientation.value}
        data-menubar=""
        orientation={orientation.value}
        dir={dir.value}
        loop={loop.value}
        currentTabStopId={currentTabStopId.value}
        onUpdateCurrentTabStopId={(id: string | null) => {
          currentTabStopId.value = id
        }}
        noActiveItem={() => true}
        style={style}
      >
        {typeof children === 'function'
          ? children({ modelValue: modelValue.value })
          : children}
      </RovingFocusGroup>
    </MenubarRootContext.Provider>
  )
}

// ---------------------------------------------------------------------------
// One menu of the bar
// ---------------------------------------------------------------------------

export interface MenubarMenuContextValue {
  value: ComputedRef<string>
  triggerElement: Ref<HTMLElement | null>
  wasKeyboardTriggerOpen: Ref<boolean>
}

export const MenubarMenuContext = createContext<MenubarMenuContextValue | null>(
  null,
)

export function useMenubarMenuContext(
  name = 'Menubar',
): MenubarMenuContextValue {
  const context = useContext(MenubarMenuContext)
  if (!context) {
    throw new Error(`[reka-ui] ${name} must be used inside MenubarMenu.`)
  }
  return context
}

export interface MenubarMenuProps {
  value?: string
  children?: any
}

export function MenubarMenu(props: MenubarMenuProps) {
  const { children } = props
  const root = useMenubarRootContext('MenubarMenu')
  const generatedValue = useId()
  const value = computed(() => props.value ?? generatedValue)
  const open = computed(() => root.modelValue.value === value.value)
  const triggerElement = ref<HTMLElement | null>(null)
  const wasKeyboardTriggerOpen = ref(false)

  watch(open, (isOpen) => {
    if (!isOpen) wasKeyboardTriggerOpen.value = false
  })

  const context: MenubarMenuContextValue = {
    value,
    triggerElement,
    wasKeyboardTriggerOpen,
  }

  return (
    <MenuRoot
      open={open.value}
      modal={false}
      dir={root.dir.value}
      unmountOnHide={root.unmountOnHide.value}
      onOpenChange={(next: boolean) => {
        if (next) root.onMenuOpen(value.value)
        else root.onMenuClose()
      }}
    >
      <MenubarMenuContext.Provider value={context}>
        {children}
      </MenubarMenuContext.Provider>
    </MenuRoot>
  )
}

// ---------------------------------------------------------------------------
// Trigger
// ---------------------------------------------------------------------------

export interface MenubarTriggerProps extends PrimitiveProps {
  disabled?: boolean
}

export function MenubarTrigger(props: MenubarTriggerProps) {
  const {
    as = 'button',
    asChild = false,
    disabled,
    id: _id,
    children,
    onPointerDown,
    onPointerEnter,
    onKeyDown,
    onFocus,
    onBlur,
    onMouseDown,
    ...rest
  } = props
  const root = useMenubarRootContext('MenubarTrigger')
  const menubarMenu = useMenubarMenuContext('MenubarTrigger')
  const menu = useMenuContext('MenubarTrigger')
  const elementRef = ref<HTMLElement | null>(null)
  // Menubar triggers use their menu value as the id, matching the value that
  // roving focus and content labels reference.
  const resolvedId = computed(() => props.id ?? menubarMenu.value.value)
  const open = computed(() => root.modelValue.value === menubarMenu.value.value)
  const isFocused = ref(false)

  const roving = useRovingFocusItem({
    id: menubarMenu.value.value,
    enabled: () => props.disabled !== true,
    disabled: () => props.disabled === true,
    active: () => false,
  })
  const rovingParts = computed(() => {
    const {
      onKeyDown: rovingKeyDown,
      onFocus: rovingFocus,
      onMouseDown: rovingMouseDown,
      tabindex: rovingTabIndex,
      ...rovingProps
    } = roving.attrs()
    return {
      onKeyDown: rovingKeyDown,
      onFocus: rovingFocus,
      onMouseDown: rovingMouseDown,
      tabindex: rovingTabIndex,
      rovingProps,
    }
  })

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
      menubarMenu.triggerElement.value = element
    },
    { immediate: true, flush: 'sync' },
  )
  onBeforeUnmount(() => {
    if (menu.trigger.value === elementRef.value) menu.trigger.value = null
    if (menubarMenu.triggerElement.value === elementRef.value) {
      menubarMenu.triggerElement.value = null
    }
    if (menu.triggerId.value === resolvedId.value) {
      menu.triggerId.value = menu.generatedTriggerId
    }
  })

  function handlePointerDown(event: PointerEvent): void {
    if (props.disabled === true || event.defaultPrevented) return
    if (event.button !== 0 || event.ctrlKey) return
    if (!open.value) {
      root.onMenuOpen(menubarMenu.value.value)
      menubarMenu.wasKeyboardTriggerOpen.value = false
      // Prevent the trigger from keeping focus while the content opens.
      event.preventDefault()
    }
  }

  function handlePointerEnter(): void {
    if (props.disabled === true) return
    const menubarOpen = Boolean(root.modelValue.value)
    if (menubarOpen && !open.value) {
      root.onMenuOpen(menubarMenu.value.value)
      focusElement(elementRef.value)
    }
  }

  function handleKeyDown(event: KeyboardEvent): void {
    if (props.disabled === true || event.defaultPrevented) return
    if (
      event.key === 'Enter' ||
      event.key === ' ' ||
      event.key === 'Spacebar'
    ) {
      root.onMenuToggle(menubarMenu.value.value)
      menubarMenu.wasKeyboardTriggerOpen.value = true
      event.preventDefault()
    } else if (event.key === 'ArrowDown') {
      root.onMenuOpen(menubarMenu.value.value)
      menubarMenu.wasKeyboardTriggerOpen.value = true
      event.preventDefault()
    }
  }

  function handleFocus(): void {
    isFocused.value = true
  }
  function handleBlur(): void {
    isFocused.value = false
  }

  return (
    <Primitive
      {...rest}
      {...rovingParts.value.rovingProps}
      as={as}
      asChild={asChild}
      elementRef={elementRef}
      id={resolvedId.value}
      role="menuitem"
      aria-haspopup="menu"
      aria-expanded={open.value}
      aria-controls={open.value ? menu.contentId.value : undefined}
      aria-disabled={disabled === true ? true : undefined}
      disabled={disabled === true ? true : undefined}
      data-value={menubarMenu.value.value}
      data-state={open.value ? 'open' : 'closed'}
      data-disabled={disabled === true ? '' : undefined}
      data-highlighted={isFocused.value ? '' : undefined}
      tabIndex={rovingParts.value.tabindex}
      onPointerDown={mergeEventHandlers(onPointerDown, handlePointerDown)}
      onPointerEnter={mergeEventHandlers(onPointerEnter, handlePointerEnter)}
      onKeyDown={mergeEventHandlers(
        rovingParts.value.onKeyDown,
        mergeEventHandlers(onKeyDown, handleKeyDown),
      )}
      onFocus={mergeEventHandlers(
        rovingParts.value.onFocus,
        mergeEventHandlers(onFocus, handleFocus),
      )}
      onBlur={mergeEventHandlers(onBlur, handleBlur)}
      onMouseDown={mergeEventHandlers(
        onMouseDown,
        rovingParts.value.onMouseDown,
      )}
    >
      {children}
    </Primitive>
  )
}

// ---------------------------------------------------------------------------
// Content
// ---------------------------------------------------------------------------

function getMenubarTriggerValues(trigger: HTMLElement | null): string[] {
  const menubar = trigger?.closest('[role="menubar"]')
  if (!menubar) return []
  return Array.from(
    menubar.querySelectorAll<HTMLElement>(
      '[data-roving-item-id]:not([data-disabled])',
    ),
  )
    .map((element) => element.getAttribute('data-roving-item-id'))
    .filter((value): value is string => Boolean(value))
}

function getNextMenubarValue(
  root: MenubarRootContextValue,
  currentValue: string,
  key: string,
  trigger: HTMLElement | null,
): string | undefined {
  const values = getMenubarTriggerValues(trigger)
  if (values.length === 0) return undefined
  const prevKey = root.dir.value === 'rtl' ? 'ArrowRight' : 'ArrowLeft'
  const nextKey = prevKey === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft'
  let ordered = values
  if (key === prevKey) ordered = [...values].reverse()
  else if (key !== nextKey) return undefined
  const index = ordered.indexOf(currentValue)
  if (index < 0) return undefined
  const after = root.loop.value
    ? [...ordered.slice(index + 1), ...ordered.slice(0, index + 1)]
    : ordered.slice(index + 1)
  return after[0]
}

export interface MenubarContentProps extends MenuContentProps {}

export function MenubarContent(props: MenubarContentProps) {
  const {
    onCloseAutoFocus: _onCloseAutoFocus,
    onFocusOutside: _onFocusOutside,
    onInteractOutside: _onInteractOutside,
    onKeyDown,
    style,
    children,
    ...rest
  } = props
  const root = useMenubarRootContext('MenubarContent')
  const menubarMenu = useMenubarMenuContext('MenubarContent')
  const menu = useMenuContext('MenubarContent')
  const hasInteractedOutside = ref(false)

  watch(
    () => menu.open.value,
    (open) => {
      if (open) hasInteractedOutside.value = false
    },
  )

  function handleCloseAutoFocus(event: Event): void {
    props.onCloseAutoFocus?.(event)
    if (!event.defaultPrevented) {
      const menubarOpen = Boolean(root.modelValue.value)
      if (!menubarOpen && !hasInteractedOutside.value) {
        focusElement(menubarMenu.triggerElement.value)
      }
      // Focus is managed above, or intentionally left where the user put it.
      event.preventDefault()
    }
    hasInteractedOutside.value = false
  }

  function handleFocusOutside(event: FocusEvent): void {
    props.onFocusOutside?.(event)
    if (event.defaultPrevented) return
    const target = event.target as Node | null
    const trigger = menu.trigger.value
    const menubar = trigger?.closest('[role="menubar"]')
    // Focus moving between the menubar's own triggers switches menus instead
    // of dismissing the open one.
    if (target && menubar && menubar.contains(target)) {
      event.preventDefault()
    }
  }

  function handleInteractOutside(event: PointerEvent | FocusEvent): void {
    props.onInteractOutside?.(event)
    hasInteractedOutside.value = true
  }

  function handleArrowNavigation(event: KeyboardEvent): void {
    if (event.defaultPrevented) return
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    const content = event.currentTarget as HTMLElement | null
    const target = event.target as HTMLElement | null
    if (!content || !target) return
    // A submenu rendered inline handles its own keys.
    if (target.closest('[data-menubar-content]') !== content) return
    const isPrevKey =
      event.key === (root.dir.value === 'rtl' ? 'ArrowRight' : 'ArrowLeft')
    // Opening a submenu with the next-menu key must not also switch menus.
    if (!isPrevKey && target.hasAttribute('data-menu-sub-trigger')) return
    const nextValue = getNextMenubarValue(
      root,
      menubarMenu.value.value,
      event.key,
      menu.trigger.value,
    )
    if (!nextValue) return
    event.preventDefault()
    root.onMenuOpen(nextValue)
  }

  return (
    <MenuContent
      {...rest}
      align={props.align ?? 'start'}
      data-menubar-content=""
      data-reka-menubar-content=""
      aria-labelledby={menu.triggerId.value}
      style={mergeStyle(style, {
        '--reka-menubar-content-transform-origin':
          'var(--reka-popper-transform-origin)',
        '--reka-menubar-content-available-width':
          'var(--reka-popper-available-width)',
        '--reka-menubar-content-available-height':
          'var(--reka-popper-available-height)',
        '--reka-menubar-trigger-width': 'var(--reka-popper-anchor-width)',
        '--reka-menubar-trigger-height': 'var(--reka-popper-anchor-height)',
      })}
      onCloseAutoFocus={handleCloseAutoFocus}
      onFocusOutside={handleFocusOutside}
      onInteractOutside={handleInteractOutside}
      onKeyDown={mergeEventHandlers(onKeyDown, handleArrowNavigation)}
    >
      {children}
    </MenuContent>
  )
}

export interface MenubarSubContentProps extends MenuSubContentProps {}

export function MenubarSubContent(props: MenubarSubContentProps) {
  const { style, onKeyDown, children, ...rest } = props
  const root = useMenubarRootContext('MenubarSubContent')
  const menubarMenu = useMenubarMenuContext('MenubarSubContent')

  function handleArrowNavigation(event: KeyboardEvent): void {
    if (event.defaultPrevented) return
    const nextKey = root.dir.value === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
    if (event.key !== nextKey) return
    const content = event.currentTarget as HTMLElement | null
    const target = event.target as HTMLElement | null
    if (!content || !target) return
    if (target.closest('[data-menubar-content]') !== content) return
    if (target.hasAttribute('data-menu-sub-trigger')) return
    const nextValue = getNextMenubarValue(
      root,
      menubarMenu.value.value,
      event.key,
      menubarMenu.triggerElement.value,
    )
    if (!nextValue) return
    event.preventDefault()
    root.onMenuOpen(nextValue)
  }

  return (
    <MenuSubContent
      {...rest}
      data-menubar-content=""
      data-reka-menubar-content=""
      style={mergeStyle(style, {
        '--reka-menubar-content-transform-origin':
          'var(--reka-popper-transform-origin)',
        '--reka-menubar-content-available-width':
          'var(--reka-popper-available-width)',
        '--reka-menubar-content-available-height':
          'var(--reka-popper-available-height)',
        '--reka-menubar-trigger-width': 'var(--reka-popper-anchor-width)',
        '--reka-menubar-trigger-height': 'var(--reka-popper-anchor-height)',
      })}
      onKeyDown={mergeEventHandlers(onKeyDown, handleArrowNavigation)}
    >
      {children}
    </MenuSubContent>
  )
}

// ---------------------------------------------------------------------------
// Thin part wrappers
// ---------------------------------------------------------------------------

export interface MenubarItemProps extends MenuItemProps {}
export function MenubarItem(props: MenubarItemProps) {
  return <MenuItem {...props} />
}

export interface MenubarCheckboxItemProps extends MenuCheckboxItemProps {}
export function MenubarCheckboxItem(props: MenubarCheckboxItemProps) {
  return <MenuCheckboxItem {...props} />
}

export interface MenubarRadioGroupProps extends MenuRadioGroupProps {}
export function MenubarRadioGroup(props: MenubarRadioGroupProps) {
  return <MenuRadioGroup {...props} />
}

export interface MenubarRadioItemProps extends MenuRadioItemProps {}
export function MenubarRadioItem(props: MenubarRadioItemProps) {
  return <MenuRadioItem {...props} />
}

export interface MenubarItemIndicatorProps extends MenuItemIndicatorProps {}
export function MenubarItemIndicator(props: MenubarItemIndicatorProps) {
  return <MenuItemIndicator {...props} />
}

export interface MenubarGroupProps extends MenuGroupProps {}
export function MenubarGroup(props: MenubarGroupProps) {
  return <MenuGroup {...props} />
}

export interface MenubarLabelProps extends MenuLabelProps {}
export function MenubarLabel(props: MenubarLabelProps) {
  return <MenuLabel {...props} />
}

export interface MenubarSeparatorProps extends MenuSeparatorProps {}
export function MenubarSeparator(props: MenubarSeparatorProps) {
  return <MenuSeparator {...props} />
}

export interface MenubarArrowProps extends MenuArrowProps {}
export function MenubarArrow(props: MenubarArrowProps) {
  return (
    <MenuArrow
      {...props}
      width={props.width ?? 10}
      height={props.height ?? 5}
      as={props.as ?? 'svg'}
    />
  )
}

export interface MenubarPortalProps extends MenuPortalProps {}
export function MenubarPortal(props: MenubarPortalProps) {
  return <MenuPortal {...props} />
}

export interface MenubarSubProps extends MenuSubProps {}
export function MenubarSub(props: MenubarSubProps) {
  return <MenuSub {...props} />
}

export interface MenubarSubTriggerProps extends MenuSubTriggerProps {}
export function MenubarSubTrigger(props: MenubarSubTriggerProps) {
  return (
    <MenuSubTrigger
      {...props}
      data-menubar-subtrigger=""
      data-reka-menubar-subtrigger=""
    />
  )
}

import {
  computed,
  createContext,
  defineComponent,
  nextTick,
  onBeforeUnmount,
  ref,
  useContext,
  watch,
} from 'actview'
import type { ComputedRef } from 'actview'
import { createElement } from '@actview/jsx'
import { containsTarget } from '../internal/dom'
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
  MenuRootProps,
  MenuSeparatorProps,
  MenuSubContentProps,
  MenuSubProps,
  MenuSubTriggerProps,
} from '../internal/menuSharedParts'
import {
  useMenuContext,
  useMenuRootContext,
  isTouchOrPenEvent,
} from '../internal/menuSharedContext'
import { usePopperAnchor } from '../internal/popper'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'

// ---------------------------------------------------------------------------
// Root
// ---------------------------------------------------------------------------

export interface ContextMenuRootContextValue {
  pressOpenDelay: ComputedRef<number>
}

export const ContextMenuRootContext =
  createContext<ContextMenuRootContextValue | null>(null)

export function useContextMenuRootContext(
  name = 'ContextMenu',
): ContextMenuRootContextValue {
  const context = useContext(ContextMenuRootContext)
  if (!context) {
    throw new Error(`[reka-ui] ${name} must be used inside ContextMenuRoot.`)
  }
  return context
}

export interface ContextMenuRootProps extends MenuRootProps {
  /** Delay in milliseconds before a touch/pen long press opens the menu. */
  pressOpenDelay?: number
}

export const ContextMenuRoot = defineComponent(function ContextMenuRoot(
  props: ContextMenuRootProps,
) {
  const context: ContextMenuRootContextValue = {
    pressOpenDelay: computed(() => props.pressOpenDelay ?? 700),
  }
  return () => {
    const {
      children,
      open,
      defaultOpen,
      modal,
      dir,
      unmountOnHide,
      onOpenChange,
    } = props
    const menu = createElement(MenuRoot, {
      open,
      defaultOpen,
      modal,
      dir,
      unmountOnHide,
      onOpenChange,
      children,
    })
    return createElement(ContextMenuRootContext.Provider, {
      value: context,
      children: menu,
    })
  }
}, 'ContextMenuRoot')

// ---------------------------------------------------------------------------
// Trigger
// ---------------------------------------------------------------------------

const claimedLongPressEvents = new WeakSet<Event>()

export interface ContextMenuTriggerProps extends PrimitiveProps {
  disabled?: boolean
}

export const ContextMenuTrigger = defineComponent(function ContextMenuTrigger(
  props: ContextMenuTriggerProps,
) {
  const menu = useMenuContext('ContextMenuTrigger')
  const context = useContextMenuRootContext('ContextMenuTrigger')
  const elementRef = ref<HTMLElement | null>(null)
  const resolvedId = computed(() => props.id ?? menu.triggerId.value)
  const point = ref({ x: 0, y: 0 })
  const isPointerOpen = ref(false)
  let pendingPointerOpen = false
  let longPressTimer: ReturnType<typeof setTimeout> | undefined

  const virtualElement = computed(() => ({
    getBoundingClientRect: () => {
      const { x, y } = point.value
      return {
        width: 0,
        height: 0,
        left: x,
        right: x,
        top: y,
        bottom: y,
        x,
        y,
        toJSON: () => ({}),
      } as DOMRect
    },
  }))
  const reference = computed(() =>
    isPointerOpen.value ? virtualElement.value : menu.trigger.value,
  )

  usePopperAnchor(elementRef, () => reference.value as any, () => true)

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
    clearLongPress()
    if (menu.trigger.value === elementRef.value) menu.trigger.value = null
    if (menu.triggerId.value === resolvedId.value) {
      menu.triggerId.value = menu.generatedTriggerId
    }
  })

  // Pick the anchor when the menu opens, and keep it while closing so the
  // content does not jump to the trigger during an exit animation.
  watch(
    () => menu.open.value,
    (open) => {
      if (open) {
        isPointerOpen.value = pendingPointerOpen
        pendingPointerOpen = false
      }
    },
  )

  function clearLongPress(): void {
    if (longPressTimer) clearTimeout(longPressTimer)
    longPressTimer = undefined
  }

  function triggerRectPoint(): { x: number; y: number } {
    const rect = elementRef.value?.getBoundingClientRect()
    return { x: rect?.left ?? 0, y: rect?.top ?? 0 }
  }

  async function openAt(x: number, y: number): Promise<void> {
    point.value = { x, y }
    // Already open: move the menu to the new pointer position.
    if (menu.open.value) {
      isPointerOpen.value = true
      return
    }
    pendingPointerOpen = true
    menu.onOpenChange(true)
    await nextTick()
    // A controlled parent may have refused the request.
    pendingPointerOpen = false
  }

  function handleContextMenu(event: MouseEvent): void {
    if (props.disabled === true || event.defaultPrevented) return
    clearLongPress()
    // Keyboard generated context menus have no pointer coordinates.
    const isKeyboardEvent = event.clientX === 0 && event.clientY === 0
    const position = isKeyboardEvent
      ? triggerRectPoint()
      : { x: event.clientX, y: event.clientY }
    void openAt(position.x, position.y)
    event.preventDefault()
  }

  function handleKeyDown(event: KeyboardEvent): void {
    if (props.disabled === true || event.defaultPrevented) return
    const isContextMenuKey = event.key === 'ContextMenu'
    const isShiftF10 = event.key === 'F10' && event.shiftKey
    if (!isContextMenuKey && !isShiftF10) return
    event.preventDefault()
    clearLongPress()
    const position = triggerRectPoint()
    void openAt(position.x, position.y)
  }

  function handlePointerDown(event: PointerEvent): void {
    if (props.disabled === true || event.defaultPrevented) return
    if (!isTouchOrPenEvent(event)) return
    clearLongPress()
    // Nested triggers all receive the same press; only the innermost enabled
    // trigger starts the long-press timer.
    if (claimedLongPressEvents.has(event)) return
    claimedLongPressEvents.add(event)
    longPressTimer = setTimeout(() => {
      longPressTimer = undefined
      void openAt(event.clientX, event.clientY)
    }, context.pressOpenDelay.value)
  }

  function handlePointerEnd(event: PointerEvent): void {
    if (event.defaultPrevented) return
    if (isTouchOrPenEvent(event)) clearLongPress()
  }

  return () => {
    const {
      as = 'span',
      asChild = false,
      disabled,
      id: _id,
      children,
      onContextMenu,
      onKeyDown,
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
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
        aria-haspopup="menu"
        data-state={menu.open.value ? 'open' : 'closed'}
        data-disabled={disabled === true ? '' : undefined}
        aria-disabled={disabled === true ? true : undefined}
        style={mergeStyle(style, {
          WebkitTouchCallout: 'none',
          // Only while open: a right click on the trigger then moves the menu
          // instead of closing and reopening it. Closed, it must not catch
          // clicks while another layer disables pointer events.
          pointerEvents: menu.open.value ? 'auto' : undefined,
        })}
        onContextMenu={mergeEventHandlers(onContextMenu, handleContextMenu)}
        onKeyDown={mergeEventHandlers(onKeyDown, handleKeyDown)}
        onPointerDown={mergeEventHandlers(onPointerDown, handlePointerDown)}
        onPointerMove={mergeEventHandlers(onPointerMove, handlePointerEnd)}
        onPointerUp={mergeEventHandlers(onPointerUp, handlePointerEnd)}
        onPointerCancel={mergeEventHandlers(onPointerCancel, handlePointerEnd)}
      >
        {children}
      </Primitive>
    )
  }
}, 'ContextMenuTrigger')

// ---------------------------------------------------------------------------
// Content
// ---------------------------------------------------------------------------

export interface ContextMenuContentProps
  extends Omit<
    MenuContentProps,
    'side' | 'sideOffset' | 'align' | 'arrowPadding' | 'updatePositionStrategy'
  > {}

export const ContextMenuContent = defineComponent(function ContextMenuContent(
  props: ContextMenuContentProps,
) {
  const menu = useMenuContext('ContextMenuContent')
  const rootContext = useMenuRootContext('ContextMenuContent')
  const hasInteractedOutside = ref(false)

  watch(
    () => menu.open.value,
    (open) => {
      if (open) hasInteractedOutside.value = false
    },
  )

  function handleCloseAutoFocus(event: Event): void {
    props.onCloseAutoFocus?.(event)
    if (!event.defaultPrevented && hasInteractedOutside.value) {
      event.preventDefault()
    }
    hasInteractedOutside.value = false
  }

  function handleInteractOutside(event: PointerEvent | FocusEvent): void {
    props.onInteractOutside?.(event)
    if (event.defaultPrevented) return
    const pointerEvent = event as PointerEvent
    // A right click on the trigger (or its descendants) moves an already open
    // context menu instead of dismissing it.
    if (
      pointerEvent.button === 2 &&
      containsTarget(menu.trigger.value, event.target)
    ) {
      event.preventDefault()
      return
    }
    if (!event.defaultPrevented && !rootContext.modal.value) {
      hasInteractedOutside.value = true
    }
  }

  return () => {
    const {
      onCloseAutoFocus: _onCloseAutoFocus,
      onInteractOutside: _onInteractOutside,
      style,
      children,
      ...rest
    } = props
    const menuStyle = mergeStyle(style, {
      '--reka-context-menu-content-transform-origin':
        'var(--reka-popper-transform-origin)',
      '--reka-context-menu-content-available-width':
        'var(--reka-popper-available-width)',
      '--reka-context-menu-content-available-height':
        'var(--reka-popper-available-height)',
      '--reka-context-menu-trigger-width':
        'var(--reka-popper-anchor-width)',
      '--reka-context-menu-trigger-height':
        'var(--reka-popper-anchor-height)',
    })
    return (
      <MenuContent
        {...rest}
        side="right"
        sideOffset={2}
        align="start"
        alignOffset={props.alignOffset ?? 0}
        avoidCollisions={props.avoidCollisions !== false}
        collisionBoundary={props.collisionBoundary ?? []}
        collisionPadding={props.collisionPadding ?? 0}
        sticky={props.sticky ?? 'partial'}
        hideWhenDetached={props.hideWhenDetached === true}
        updatePositionStrategy="always"
        style={menuStyle}
        onCloseAutoFocus={handleCloseAutoFocus}
        onInteractOutside={handleInteractOutside}
      >
        {children}
      </MenuContent>
    )
  }
}, 'ContextMenuContent')

// ---------------------------------------------------------------------------
// Thin part wrappers
// ---------------------------------------------------------------------------

export interface ContextMenuItemProps extends MenuItemProps {}
export const ContextMenuItem = defineComponent(function ContextMenuItem(
  props: ContextMenuItemProps,
) {
  return () => createElement(MenuItem, props)
}, 'ContextMenuItem')

export interface ContextMenuCheckboxItemProps extends MenuCheckboxItemProps {}
export const ContextMenuCheckboxItem = defineComponent(function ContextMenuCheckboxItem(
  props: ContextMenuCheckboxItemProps,
) {
  return () => createElement(MenuCheckboxItem, props)
}, 'ContextMenuCheckboxItem')

export interface ContextMenuRadioGroupProps extends MenuRadioGroupProps {}
export const ContextMenuRadioGroup = defineComponent(function ContextMenuRadioGroup(
  props: ContextMenuRadioGroupProps,
) {
  return () => createElement(MenuRadioGroup, props)
}, 'ContextMenuRadioGroup')

export interface ContextMenuRadioItemProps extends MenuRadioItemProps {}
export const ContextMenuRadioItem = defineComponent(function ContextMenuRadioItem(
  props: ContextMenuRadioItemProps,
) {
  return () => createElement(MenuRadioItem, props)
}, 'ContextMenuRadioItem')

export interface ContextMenuItemIndicatorProps extends MenuItemIndicatorProps {}
export const ContextMenuItemIndicator = defineComponent(function ContextMenuItemIndicator(
  props: ContextMenuItemIndicatorProps,
) {
  return () => createElement(MenuItemIndicator, props)
}, 'ContextMenuItemIndicator')

export interface ContextMenuGroupProps extends MenuGroupProps {}
export const ContextMenuGroup = defineComponent(function ContextMenuGroup(
  props: ContextMenuGroupProps,
) {
  return () => createElement(MenuGroup, props)
}, 'ContextMenuGroup')

export interface ContextMenuLabelProps extends MenuLabelProps {}
export const ContextMenuLabel = defineComponent(function ContextMenuLabel(
  props: ContextMenuLabelProps,
) {
  return () => createElement(MenuLabel, props)
}, 'ContextMenuLabel')

export interface ContextMenuSeparatorProps extends MenuSeparatorProps {}
export const ContextMenuSeparator = defineComponent(function ContextMenuSeparator(
  props: ContextMenuSeparatorProps,
) {
  return () => createElement(MenuSeparator, props)
}, 'ContextMenuSeparator')

export interface ContextMenuArrowProps extends MenuArrowProps {}
export const ContextMenuArrow = defineComponent(function ContextMenuArrow(
  props: ContextMenuArrowProps,
) {
  return () => (
    <MenuArrow
      {...props}
      width={props.width ?? 10}
      height={props.height ?? 5}
      as={props.as ?? 'svg'}
    />
  )
}, 'ContextMenuArrow')

export interface ContextMenuPortalProps extends MenuPortalProps {}
export const ContextMenuPortal = defineComponent(function ContextMenuPortal(
  props: ContextMenuPortalProps,
) {
  return () => createElement(MenuPortal, props)
}, 'ContextMenuPortal')

export interface ContextMenuSubProps extends MenuSubProps {}
export const ContextMenuSub = defineComponent(function ContextMenuSub(
  props: ContextMenuSubProps,
) {
  return () => createElement(MenuSub, props)
}, 'ContextMenuSub')

export interface ContextMenuSubTriggerProps extends MenuSubTriggerProps {}
export const ContextMenuSubTrigger = defineComponent(function ContextMenuSubTrigger(
  props: ContextMenuSubTriggerProps,
) {
  return () => createElement(MenuSubTrigger, props)
}, 'ContextMenuSubTrigger')

export interface ContextMenuSubContentProps extends MenuSubContentProps {}
export const ContextMenuSubContent = defineComponent(function ContextMenuSubContent(
  props: ContextMenuSubContentProps,
) {
  return () => {
    const { style, ...rest } = props
    return (
      <MenuSubContent
        {...rest}
        style={mergeStyle(style, {
          '--reka-context-menu-content-transform-origin':
            'var(--reka-popper-transform-origin)',
          '--reka-context-menu-content-available-width':
            'var(--reka-popper-available-width)',
          '--reka-context-menu-content-available-height':
            'var(--reka-popper-available-height)',
          '--reka-context-menu-trigger-width':
            'var(--reka-popper-anchor-width)',
          '--reka-context-menu-trigger-height':
            'var(--reka-popper-anchor-height)',
        })}
      >
        {props.children}
      </MenuSubContent>
    )
  }
}, 'ContextMenuSubContent')

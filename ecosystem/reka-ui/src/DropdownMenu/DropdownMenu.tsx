import {
  computed,
  createContext,
  defineComponent,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  useContext,
  useId,
  watch,
} from 'actview'
import type { ComputedRef, Ref } from 'actview'
import { createElement } from '@actview/jsx'
import type { VNodeChildren } from '@actview/jsx'
import {
  containsTarget,
  focusElement,
} from '../internal/dom'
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
  MenuRootScope,
  MenuSeparatorProps,
  MenuSubContentProps,
  MenuSubProps,
  MenuSubTriggerProps,
} from '../internal/menuSharedParts'
import {
  useMenuContentContext,
  useMenuContext,
  useMenuRootContext,
} from '../internal/menuSharedContext'
import { usePopperAnchor } from '../internal/popper'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useControllableState } from '../internal/state'

// ---------------------------------------------------------------------------
// Root
// ---------------------------------------------------------------------------

export interface DropdownMenuRootContextValue {
  open: ComputedRef<boolean>
  onOpenChange: (open: boolean) => void
  onOpenToggle: () => void
  triggerElement: Ref<HTMLElement | null>
  triggerId: Ref<string>
  contentId: Ref<string>
  modal: ComputedRef<boolean>
  dir: ComputedRef<'ltr' | 'rtl'>
}

export const DropdownMenuRootContext =
  createContext<DropdownMenuRootContextValue | null>(null)

export function useDropdownMenuRootContext(
  name = 'DropdownMenu',
): DropdownMenuRootContextValue {
  const context = useContext(DropdownMenuRootContext)
  if (!context) {
    throw new Error(`[reka-ui] ${name} must be used inside DropdownMenuRoot.`)
  }
  return context
}

const DropdownMenuRootBridge = defineComponent(function DropdownMenuRootBridge(
  props: { children?: any },
) {
  const menu = useMenuContext('DropdownMenuRoot')
  const root = useMenuRootContext('DropdownMenuRoot')
  const context: DropdownMenuRootContextValue = {
    open: menu.open,
    onOpenChange: menu.onOpenChange,
    onOpenToggle: () => {
      menu.onOpenChange(!menu.open.value)
    },
    triggerElement: menu.trigger,
    triggerId: menu.triggerId,
    contentId: menu.contentId,
    modal: root.modal,
    dir: root.dir,
  }
  return () => (
    <DropdownMenuRootContext.Provider value={context}>
      {props.children}
    </DropdownMenuRootContext.Provider>
  )
}, 'DropdownMenuRootBridge')

export interface DropdownMenuRootProps extends MenuRootProps {}

export const DropdownMenuRoot = defineComponent(function DropdownMenuRoot(
  props: DropdownMenuRootProps,
) {
  const renderChildren = (scope: MenuRootScope): any => {
    const children =
      typeof props.children === 'function'
        ? props.children({ open: scope.open })
        : props.children
    return createElement(DropdownMenuRootBridge, { children })
  }
  return () => {
    const {
      children: _children,
      open,
      defaultOpen,
      modal,
      dir,
      unmountOnHide,
      onOpenChange,
    } = props
    return createElement(MenuRoot, {
      open,
      defaultOpen,
      modal,
      dir,
      unmountOnHide,
      onOpenChange,
      children: renderChildren,
    })
  }
}, 'DropdownMenuRoot')

// ---------------------------------------------------------------------------
// Trigger / content
// ---------------------------------------------------------------------------

export interface DropdownMenuTriggerProps extends PrimitiveProps {
  disabled?: boolean
}

export const DropdownMenuTrigger = defineComponent(function DropdownMenuTrigger(
  props: DropdownMenuTriggerProps,
) {
  const menu = useMenuContext('DropdownMenuTrigger')
  const elementRef = ref<HTMLElement | null>(null)
  const resolvedId = computed(() => props.id ?? menu.triggerId.value)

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
    if (menu.trigger.value === elementRef.value) menu.trigger.value = null
    if (menu.triggerId.value === resolvedId.value) {
      menu.triggerId.value = menu.generatedTriggerId
    }
  })

  function handleClick(event: MouseEvent): void {
    if (event.defaultPrevented || props.disabled === true) return
    // Only the primary button without the macOS context-menu modifier toggles.
    if (event.button !== 0 || event.ctrlKey) return
    const opening = !menu.open.value
    menu.onOpenChange(opening)
    if (opening) event.preventDefault()
  }

  function handleKeyDown(event: KeyboardEvent): void {
    if (event.defaultPrevented || props.disabled === true) return
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
      menu.onOpenChange(!menu.open.value)
      event.preventDefault()
    } else if (event.key === 'ArrowDown') {
      menu.onOpenChange(true)
      event.preventDefault()
    }
  }

  return () => {
    const {
      as = 'button',
      asChild = false,
      disabled,
      id: _id,
      children,
      onClick,
      onKeyDown,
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
        aria-expanded={menu.open.value}
        aria-controls={menu.open.value ? menu.contentId.value : undefined}
        data-state={menu.open.value ? 'open' : 'closed'}
        data-disabled={disabled === true ? '' : undefined}
        disabled={disabled === true ? true : undefined}
        onClick={mergeEventHandlers(onClick, handleClick)}
        onKeyDown={mergeEventHandlers(onKeyDown, handleKeyDown)}
      >
        {children}
      </Primitive>
    )
  }
}, 'DropdownMenuTrigger')

export interface DropdownMenuContentProps extends MenuContentProps {}

export const DropdownMenuContent = defineComponent(function DropdownMenuContent(
  props: DropdownMenuContentProps,
) {
  const menu = useMenuContext('DropdownMenuContent')
  const rootContext = useMenuRootContext('DropdownMenuContent')
  const hasInteractedOutside = ref(false)

  watch(
    () => menu.open.value,
    (open) => {
      if (open) hasInteractedOutside.value = false
    },
  )

  function handleCloseAutoFocus(event: Event): void {
    props.onCloseAutoFocus?.(event)
    if (event.defaultPrevented) return
    if (!hasInteractedOutside.value) {
      const trigger = menu.trigger.value
      setTimeout(() => {
        if (trigger?.isConnected) focusElement(trigger)
      }, 0)
    }
    hasInteractedOutside.value = false
    // Focus is restored manually above, or intentionally left where the user
    // moved it by interacting outside the menu.
    event.preventDefault()
  }

  function handleInteractOutside(event: PointerEvent | FocusEvent): void {
    props.onInteractOutside?.(event)
    if (event.defaultPrevented) return
    const target = event.target as Node | null
    const pointerEvent = event as PointerEvent
    const isRightClick =
      pointerEvent.button === 2 || (pointerEvent.button === 0 && pointerEvent.ctrlKey === true)
    // Outside actions leave focus where the user put it, and right clicks are
    // treated like outside interactions even in modal menus.
    if (!rootContext.modal.value || isRightClick) {
      hasInteractedOutside.value = true
    }
    if (containsTarget(menu.trigger.value, target)) {
      event.preventDefault()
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
      '--reka-dropdown-menu-content-transform-origin':
        'var(--reka-popper-transform-origin)',
      '--reka-dropdown-menu-content-available-width':
        'var(--reka-popper-available-width)',
      '--reka-dropdown-menu-content-available-height':
        'var(--reka-popper-available-height)',
      '--reka-dropdown-menu-trigger-width':
        'var(--reka-popper-anchor-width)',
      '--reka-dropdown-menu-trigger-height':
        'var(--reka-popper-anchor-height)',
    })
    return (
      <MenuContent
        {...rest}
        style={menuStyle}
        onCloseAutoFocus={handleCloseAutoFocus}
        onInteractOutside={handleInteractOutside}
      >
        {children}
      </MenuContent>
    )
  }
}, 'DropdownMenuContent')

// ---------------------------------------------------------------------------
// Thin part wrappers
// ---------------------------------------------------------------------------

export interface DropdownMenuItemProps extends MenuItemProps {}
export const DropdownMenuItem = defineComponent(function DropdownMenuItem(
  props: DropdownMenuItemProps,
) {
  return () => createElement(MenuItem, props)
}, 'DropdownMenuItem')

export interface DropdownMenuCheckboxItemProps extends MenuCheckboxItemProps {}
export const DropdownMenuCheckboxItem = defineComponent(
  function DropdownMenuCheckboxItem(props: DropdownMenuCheckboxItemProps) {
    return () => createElement(MenuCheckboxItem, props)
  },
  'DropdownMenuCheckboxItem',
)

export interface DropdownMenuRadioGroupProps extends MenuRadioGroupProps {}
export const DropdownMenuRadioGroup = defineComponent(function DropdownMenuRadioGroup(
  props: DropdownMenuRadioGroupProps,
) {
  return () => createElement(MenuRadioGroup, props)
}, 'DropdownMenuRadioGroup')

export interface DropdownMenuRadioItemProps extends MenuRadioItemProps {}
export const DropdownMenuRadioItem = defineComponent(function DropdownMenuRadioItem(
  props: DropdownMenuRadioItemProps,
) {
  return () => createElement(MenuRadioItem, props)
}, 'DropdownMenuRadioItem')

export interface DropdownMenuItemIndicatorProps extends MenuItemIndicatorProps {}
export const DropdownMenuItemIndicator = defineComponent(
  function DropdownMenuItemIndicator(props: DropdownMenuItemIndicatorProps) {
    return () => createElement(MenuItemIndicator, props)
  },
  'DropdownMenuItemIndicator',
)

export interface DropdownMenuGroupProps extends MenuGroupProps {}
export const DropdownMenuGroup = defineComponent(function DropdownMenuGroup(
  props: DropdownMenuGroupProps,
) {
  return () => createElement(MenuGroup, props)
}, 'DropdownMenuGroup')

export interface DropdownMenuLabelProps extends MenuLabelProps {}
export const DropdownMenuLabel = defineComponent(function DropdownMenuLabel(
  props: DropdownMenuLabelProps,
) {
  return () => createElement(MenuLabel, props)
}, 'DropdownMenuLabel')

export interface DropdownMenuSeparatorProps extends MenuSeparatorProps {}
export const DropdownMenuSeparator = defineComponent(function DropdownMenuSeparator(
  props: DropdownMenuSeparatorProps,
) {
  return () => createElement(MenuSeparator, props)
}, 'DropdownMenuSeparator')

export interface DropdownMenuArrowProps extends MenuArrowProps {}
export const DropdownMenuArrow = defineComponent(function DropdownMenuArrow(
  props: DropdownMenuArrowProps,
) {
  return () => (
    <MenuArrow
      {...props}
      width={props.width ?? 10}
      height={props.height ?? 5}
      as={props.as ?? 'svg'}
    />
  )
}, 'DropdownMenuArrow')

export interface DropdownMenuPortalProps extends MenuPortalProps {}
export const DropdownMenuPortal = defineComponent(function DropdownMenuPortal(
  props: DropdownMenuPortalProps,
) {
  return () => createElement(MenuPortal, props)
}, 'DropdownMenuPortal')

export interface DropdownMenuSubProps extends MenuSubProps {}
export const DropdownMenuSub = defineComponent(function DropdownMenuSub(
  props: DropdownMenuSubProps,
) {
  return () => createElement(MenuSub, props)
}, 'DropdownMenuSub')

export interface DropdownMenuSubTriggerProps extends MenuSubTriggerProps {}
export const DropdownMenuSubTrigger = defineComponent(function DropdownMenuSubTrigger(
  props: DropdownMenuSubTriggerProps,
) {
  return () => createElement(MenuSubTrigger, props)
}, 'DropdownMenuSubTrigger')

export interface DropdownMenuSubContentProps extends MenuSubContentProps {}
export const DropdownMenuSubContent = defineComponent(function DropdownMenuSubContent(
  props: DropdownMenuSubContentProps,
) {
  return () => {
    const { style, ...rest } = props
    return (
      <MenuSubContent
        {...rest}
        style={mergeStyle(style, {
          '--reka-dropdown-menu-content-transform-origin':
            'var(--reka-popper-transform-origin)',
          '--reka-dropdown-menu-content-available-width':
            'var(--reka-popper-available-width)',
          '--reka-dropdown-menu-content-available-height':
            'var(--reka-popper-available-height)',
          '--reka-dropdown-menu-trigger-width':
            'var(--reka-popper-anchor-width)',
          '--reka-dropdown-menu-trigger-height':
            'var(--reka-popper-anchor-height)',
        })}
      >
        {props.children}
      </MenuSubContent>
    )
  }
}, 'DropdownMenuSubContent')

// ---------------------------------------------------------------------------
// Optional filter field
// ---------------------------------------------------------------------------

export interface DropdownMenuFilterScope {
  modelValue: string
}

export interface DropdownMenuFilterProps extends PrimitiveProps {
  modelValue?: string
  autoFocus?: boolean
  disabled?: boolean
  onUpdateModelValue?: (value: string) => void
  children?: VNodeChildren | ((scope: DropdownMenuFilterScope) => any)
}

export const DropdownMenuFilter = defineComponent(function DropdownMenuFilter(
  props: DropdownMenuFilterProps,
) {
  const content = useMenuContentContext('DropdownMenuFilter')
  const modelValue = useControllableState<string>({
    value: () => props.modelValue,
    defaultValue: '',
    onChange: (value) => {
      props.onUpdateModelValue?.(value)
    },
  })
  const elementRef = ref<HTMLElement | null>(null)
  const generatedId = useId()
  const resolvedId = computed(() => props.id ?? `${generatedId}-menu-filter`)
  const activeDescendant = computed(
    () => content.highlightedElement.value?.id || undefined,
  )

  watch(
    modelValue,
    (value) => {
      content.searchRef.value = value ?? ''
    },
    { immediate: true, flush: 'sync' },
  )

  onMounted(() => {
    content.onFilterElementChange(elementRef.value)
    if (props.autoFocus === true && props.disabled !== true) {
      void nextTick(() => {
        if (elementRef.value?.isConnected) focusElement(elementRef.value)
      })
    }
  })
  onBeforeUnmount(() => {
    content.onFilterElementChange(null)
    content.searchRef.value = ''
  })

  function handleInput(event: Event): void {
    if (props.disabled === true) return
    const target = event.target as HTMLInputElement | null
    if (!target) return
    modelValue.value = target.value
    content.searchRef.value = target.value
  }

  function handleKeyDown(event: KeyboardEvent): void {
    if (props.disabled === true || event.defaultPrevented) return
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      event.preventDefault()
      content.onKeydownNavigation(event)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      content.onKeydownEnter(event)
    } else if (event.key === 'Escape' && modelValue.value) {
      event.preventDefault()
      event.stopPropagation()
      modelValue.value = ''
      content.searchRef.value = ''
    }
  }

  return () => {
    const {
      as = 'input',
      asChild = false,
      modelValue: _modelValue,
      autoFocus: _autoFocus,
      disabled,
      onUpdateModelValue: _onUpdateModelValue,
      id: _id,
      children,
      onInput,
      onKeyDown,
      ...rest
    } = props
    const renderedChildren =
      typeof children === 'function'
        ? children({ modelValue: modelValue.value })
        : children
    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        elementRef={elementRef}
        id={resolvedId.value}
        type="text"
        role="searchbox"
        value={modelValue.value}
        disabled={disabled === true ? true : undefined}
        aria-disabled={disabled === true ? true : undefined}
        data-disabled={disabled === true ? '' : undefined}
        aria-activedescendant={activeDescendant.value}
        onInput={mergeEventHandlers(onInput, handleInput)}
        onKeyDown={mergeEventHandlers(onKeyDown, handleKeyDown)}
      >
        {renderedChildren}
      </Primitive>
    )
  }
}, 'DropdownMenuFilter')

import {
  computed,
  defineComponent,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'actview'
import { createElement } from '@actview/jsx'
import type { VNodeChildren } from '@actview/jsx'
import { useDismissableLayer } from '../internal/dismissableLayer'
import { getActiveElement } from '../internal/dom'
import { acquireBodyScrollLock } from '../internal/layers'
import { mergeStyle } from '../internal/merge'
import { usePresence } from '../internal/presence'
import { PopperContent } from '../internal/popper'
import type { PopperContentProps } from '../internal/popper'
import { Primitive } from '../internal/primitive'
import { useListboxRootContext } from '../Listbox/context'
import {
  ComboboxContentContext,
  useComboboxRootContext,
} from './context'
import type { ComboboxPosition } from './context'

export interface ComboboxContentProps
  extends Omit<
    PopperContentProps,
    'present' | 'contentElementRef' | 'role' | 'onPlaced' | 'children'
  > {
  forceMount?: boolean
  position?: ComboboxPosition
  bodyLock?: boolean
  hideWhenEmpty?: boolean
  disableOutsidePointerEvents?: boolean
  onEscapeKeyDown?: (event: KeyboardEvent) => void
  onPointerDownOutside?: (event: PointerEvent) => void
  onFocusOutside?: (event: FocusEvent) => void
  onInteractOutside?: (event: PointerEvent | FocusEvent) => void
  children?: VNodeChildren
}

export const ComboboxContent = defineComponent(function ComboboxContent(
  props: ComboboxContentProps,
) {
  const root = useComboboxRootContext('ComboboxContent')
  const listbox = useListboxRootContext('ComboboxContent')
  const contentElement = ref<HTMLElement | null>(null)
  const position = computed<ComboboxPosition>(() =>
    props.position === 'popper' ? 'popper' : 'inline',
  )
  const presence = usePresence(
    () => props.forceMount === true || root.open.value,
    contentElement,
  )
  const resolvedId = computed(() => props.id ?? root.contentId.value)
  watch(
    resolvedId,
    (id) => {
      if (props.id) root.contentId.value = id
    },
    { immediate: true, flush: 'sync' },
  )

  const isEventTargetWithinCombobox = (
    target: EventTarget | null,
  ): boolean => {
    if (root.parentElement.value?.contains(target as Node)) return true
    const element = target instanceof Element ? target : null
    const label = element?.closest('label') as HTMLLabelElement | null
    const control = label?.control
    return !!control && !!root.parentElement.value?.contains(control)
  }

  useDismissableLayer({
    element: contentElement,
    present: () => props.forceMount === true || root.open.value,
    disableOutsidePointerEvents: () =>
      props.disableOutsidePointerEvents === true,
    trackFocusOutside: () => true,
    isPointerDownIgnored: (event) =>
      isEventTargetWithinCombobox(event.target),
    isFocusOutsideIgnored: (event) =>
      isEventTargetWithinCombobox(event.target),
    onEscapeKeyDown: (event) => {
      props.onEscapeKeyDown?.(event)
    },
    onPointerDownOutside: (event) => {
      props.onPointerDownOutside?.(event)
    },
    onFocusOutside: (event) => {
      props.onFocusOutside?.(event)
    },
    onInteractOutside: (event) => {
      props.onInteractOutside?.(event)
    },
    onDismiss: () => {
      root.onOpenChange(false)
    },
  })

  watch(
    [
      () => props.forceMount === true || root.open.value,
      contentElement,
      () => props.bodyLock === true,
    ],
    ([present, element, lock], _old, onCleanup) => {
      if (!present || !element || !lock) return
      const release = acquireBodyScrollLock(element.ownerDocument)
      onCleanup(release)
    },
    { immediate: true, flush: 'post' },
  )

  const isInputWithinContent = ref(false)
  onMounted(() => {
    if (root.inputElement.value) {
      isInputWithinContent.value =
        contentElement.value?.contains(root.inputElement.value) ?? false
      if (
        (props.forceMount === true || root.open.value) &&
        isInputWithinContent.value &&
        root.focusInputOnOpen.value
      ) {
        root.inputElement.value.focus()
      }
    }
  })
  watch(
    () => root.open.value,
    async (isOpen) => {
      if (!isOpen || !isInputWithinContent.value) return
      await nextTick()
      if (root.open.value && root.focusInputOnOpen.value) {
        root.inputElement.value?.focus()
      }
    },
  )
  onBeforeUnmount(() => {
    if (!isInputWithinContent.value) return
    const active = getActiveElement()
    if (!active || active === document.body) {
      root.triggerElement.value?.focus()
    }
  })

  return () => {
    const present = props.forceMount === true || root.open.value
    if (
      props.forceMount !== true &&
      root.unmountOnHide.value &&
      !presence.mounted.value
    ) {
      return null
    }
    const visible = present || presence.leaving.value
    const {
      forceMount: _forceMount,
      position: _position,
      bodyLock: _bodyLock,
      hideWhenEmpty,
      disableOutsidePointerEvents: _disableOutsidePointerEvents,
      onEscapeKeyDown: _onEscapeKeyDown,
      onPointerDownOutside: _onPointerDownOutside,
      onFocusOutside: _onFocusOutside,
      onInteractOutside: _onInteractOutside,
      style,
      children,
      id: _id,
      side,
      sideOffset,
      align,
      alignOffset,
      avoidCollisions,
      collisionBoundary,
      collisionPadding,
      arrowPadding,
      hideShiftedArrow,
      sticky,
      hideWhenDetached,
      positionStrategy,
      updatePositionStrategy,
      reference,
      dir: _dir,
      as,
      asChild,
      ...rest
    } = props
    const isEmpty = root.isEmpty.value
    const contentStyle = mergeStyle(style, {
      display:
        hideWhenEmpty === true && isEmpty ? 'none' : 'flex',
      flexDirection: 'column',
      outline: 'none',
      boxSizing: 'border-box',
      ...(position.value === 'popper'
        ? {
            '--reka-combobox-content-transform-origin':
              'var(--reka-popper-transform-origin)',
            '--reka-combobox-content-available-width':
              'var(--reka-popper-available-width)',
            '--reka-combobox-content-available-height':
              'var(--reka-popper-available-height)',
            '--reka-combobox-trigger-width':
              'var(--reka-popper-anchor-width)',
            '--reka-combobox-trigger-height':
              'var(--reka-popper-anchor-height)',
          }
        : {}),
      pointerEvents:
        visible && props.disableOutsidePointerEvents === true
          ? 'auto'
          : undefined,
    })
    const sharedAttrs: Record<string, any> = {
      id: resolvedId.value,
      role: 'listbox',
      'data-state': root.open.value ? 'open' : 'closed',
      'data-empty': isEmpty ? '' : undefined,
      'aria-multiselectable': root.multiple.value,
      'aria-orientation': listbox.orientation.value,
      'data-orientation': listbox.orientation.value,
      dir: root.dir.value,
      hidden: props.forceMount === true ? undefined : !visible,
      style: contentStyle,
    }
    let content: any
    if (position.value === 'popper') {
      content = (
        <PopperContent
          {...rest}
          {...sharedAttrs}
          as={as}
          asChild={asChild}
          side={side}
          sideOffset={sideOffset}
          align={align}
          alignOffset={alignOffset}
          avoidCollisions={avoidCollisions}
          collisionBoundary={collisionBoundary}
          collisionPadding={collisionPadding}
          arrowPadding={arrowPadding}
          hideShiftedArrow={hideShiftedArrow}
          sticky={sticky}
          hideWhenDetached={hideWhenDetached}
          positionStrategy={positionStrategy}
          updatePositionStrategy={updatePositionStrategy}
          reference={reference}
          contentElementRef={contentElement}
          present={present}
        >
          {children}
        </PopperContent>
      )
    } else {
      content = (
        <Primitive
          {...rest}
          {...sharedAttrs}
          as={as ?? 'div'}
          asChild={asChild}
          elementRef={contentElement}
        >
          {children}
        </Primitive>
      )
    }
    return createElement(ComboboxContentContext.Provider, {
      value: { position },
      children: content,
    })
  }
}, 'ComboboxContent')

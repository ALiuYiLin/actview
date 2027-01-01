import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'actview'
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

export function ComboboxContent(props: ComboboxContentProps) {
  const {
    forceMount,
    position,
    bodyLock,
    hideWhenEmpty,
    disableOutsidePointerEvents,
    onEscapeKeyDown,
    onPointerDownOutside,
    onFocusOutside,
    onInteractOutside,
    style,
    children,
    id,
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
  const root = useComboboxRootContext('ComboboxContent')
  const listbox = useListboxRootContext('ComboboxContent')
  const contentElement = ref<HTMLElement | null>(null)
  const resolvedPosition = computed<ComboboxPosition>(() =>
    position === 'popper' ? 'popper' : 'inline',
  )
  const presence = usePresence(
    () => forceMount === true || root.open.value,
    contentElement,
  )
  const resolvedId = computed(() => id ?? root.contentId.value)
  watch(
    resolvedId,
    (value) => {
      if (id) root.contentId.value = value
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
    present: () => forceMount === true || root.open.value,
    disableOutsidePointerEvents: () =>
      disableOutsidePointerEvents === true,
    trackFocusOutside: () => true,
    isPointerDownIgnored: (event) =>
      isEventTargetWithinCombobox(event.target),
    isFocusOutsideIgnored: (event) =>
      isEventTargetWithinCombobox(event.target),
    onEscapeKeyDown: (event) => {
      onEscapeKeyDown?.(event)
    },
    onPointerDownOutside: (event) => {
      onPointerDownOutside?.(event)
    },
    onFocusOutside: (event) => {
      onFocusOutside?.(event)
    },
    onInteractOutside: (event) => {
      onInteractOutside?.(event)
    },
    onDismiss: () => {
      root.onOpenChange(false)
    },
  })

  watch(
    [
      () => forceMount === true || root.open.value,
      contentElement,
      () => bodyLock === true,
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
        (forceMount === true || root.open.value) &&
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

  const present = computed(
    () => forceMount === true || root.open.value,
  )
  const visible = computed(
    () => present.value || presence.leaving.value,
  )
  const shouldRender = computed(
    () =>
      forceMount === true ||
      !root.unmountOnHide.value ||
      presence.mounted.value,
  )
  const isEmpty = computed(() => root.isEmpty.value)
  const contentStyle = computed(() =>
    mergeStyle(style, {
      display:
        hideWhenEmpty === true && isEmpty.value ? 'none' : 'flex',
      flexDirection: 'column',
      outline: 'none',
      boxSizing: 'border-box',
      ...(resolvedPosition.value === 'popper'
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
        visible.value && disableOutsidePointerEvents === true
          ? 'auto'
          : undefined,
    }),
  )
  const sharedAttrs = computed<Record<string, any>>(() => ({
    id: resolvedId.value,
    role: 'listbox',
    'data-state': root.open.value ? 'open' : 'closed',
    'data-empty': isEmpty.value ? '' : undefined,
    'aria-multiselectable': root.multiple.value,
    'aria-orientation': listbox.orientation.value,
    'data-orientation': listbox.orientation.value,
    dir: root.dir.value,
    hidden: forceMount === true ? undefined : !visible.value,
    style: contentStyle.value,
  }))

  return (
    <>
      {shouldRender.value ? (
        <ComboboxContentContext.Provider
          value={{ position: resolvedPosition }}
        >
          {resolvedPosition.value === 'popper' ? (
            <PopperContent
              {...rest}
              {...sharedAttrs.value}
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
              present={present.value}
            >
              {children}
            </PopperContent>
          ) : (
            <Primitive
              {...rest}
              {...sharedAttrs.value}
              as={as ?? 'div'}
              asChild={asChild}
              elementRef={contentElement}
            >
              {children}
            </Primitive>
          )}
        </ComboboxContentContext.Provider>
      ) : null}
    </>
  )
}

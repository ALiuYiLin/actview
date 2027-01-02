import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'actview'
import { mergeEventHandlers, mergeStyle } from '../internal/merge'
import { useDismissableLayer } from '../internal/dismissableLayer'
import { usePresence } from '../internal/presence'
import { PopperContent } from '../internal/popper'
import type { PopperContentProps } from '../internal/popper'
import { useHoverCardContext } from './context'

export interface HoverCardContentProps extends Omit<
  PopperContentProps,
  'present' | 'onPlaced' | 'contentElementRef'
> {
  forceMount?: boolean
  onEscapeKeyDown?: (event: KeyboardEvent) => void
  onPointerDownOutside?: (event: PointerEvent) => void
  onFocusOutside?: (event: FocusEvent) => void
  onInteractOutside?: (event: PointerEvent | FocusEvent) => void
}

export function HoverCardContent(props: HoverCardContentProps) {
  const {
    forceMount: _forceMount,
    onEscapeKeyDown: _onEscapeKeyDown,
    onPointerDownOutside: _onPointerDownOutside,
    onFocusOutside: _onFocusOutside,
    onInteractOutside: _onInteractOutside,
    id: _id,
    style,
    children,
    onPointerEnter,
    onPointerLeave,
    onPointerDown,
    onPointerUp,
    ...rest
  } = props

  const root = useHoverCardContext('HoverCardContent')
  const contentElement = ref<HTMLElement | null>(null)
  const presence = usePresence(() => root.open.value, contentElement)

  useDismissableLayer({
    element: contentElement,
    present: () => root.open.value,
    trackFocusOutside: () => true,
    onEscapeKeyDown: (event) => {
      props.onEscapeKeyDown?.(event)
    },
    onPointerDownOutside: (event) => {
      props.onPointerDownOutside?.(event)
    },
    onFocusOutside: (event) => {
      props.onFocusOutside?.(event)
      // Reka follows the trigger rather than stealing focus into the card, so
      // focus leaving the content must not dismiss a hover card.
      event.preventDefault()
    },
    onInteractOutside: (event) => {
      props.onInteractOutside?.(event)
    },
    onDismiss: () => {
      root.onDismiss()
    },
  })

  const handleScroll = (event: Event): void => {
    const target = event.target as Node | null
    const trigger = root.triggerElement.value
    if (!target || !trigger) return
    if (target === trigger.ownerDocument || target.contains(trigger)) {
      root.onDismiss()
    }
  }
  onMounted(() => {
    if (typeof window !== 'undefined') {
      window.addEventListener('scroll', handleScroll, true)
    }
  })
  onBeforeUnmount(() => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('scroll', handleScroll, true)
    }
    root.hasSelectionRef.value = false
    root.isPointerDownOnContentRef.value = false
  })

  // HoverCard content is not part of the Tab sequence while it is open.
  watch(
    [contentElement, () => root.open.value],
    ([element, isOpen]) => {
      if (!element || !isOpen) return
      nextTick(() => {
        if (!root.open.value) return
        ;(element as HTMLElement)
          .querySelectorAll<HTMLElement>(
            'a[href], button, input, select, textarea, [tabindex]',
          )
          .forEach((tabbable) => {
            if (tabbable.getAttribute('tabindex') !== '-1') {
              tabbable.setAttribute('tabindex', '-1')
              tabbable.setAttribute('data-reka-hover-card-tabindex', '')
            }
          })
      })
    },
    { immediate: true, flush: 'post' },
  )

  const handlePointerEnter = (event: PointerEvent): void => {
    if (event.pointerType === 'touch') return
    root.onOpen()
  }
  const handlePointerLeave = (event: PointerEvent): void => {
    if (event.pointerType === 'touch') return
    root.onClose()
  }
  const handlePointerDown = (): void => {
    root.hasSelectionRef.value = false
    root.isPointerDownOnContentRef.value = true
  }
  const handlePointerUp = (): void => {
    root.isPointerDownOnContentRef.value = false
    nextTick(() => {
      const selection = document.getSelection?.()?.toString() ?? ''
      if (selection !== '') root.hasSelectionRef.value = true
    })
  }

  const shouldRender = computed(
    () => props.forceMount || presence.mounted.value,
  )
  const visible = computed(
    () => props.forceMount || root.open.value || presence.leaving.value,
  )
  const hoverStyle = computed(() =>
    mergeStyle(style, {
      '--reka-hover-card-content-transform-origin':
        'var(--reka-popper-transform-origin)',
      '--reka-hover-card-content-available-width':
        'var(--reka-popper-available-width)',
      '--reka-hover-card-content-available-height':
        'var(--reka-popper-available-height)',
      '--reka-hover-card-trigger-width': 'var(--reka-popper-anchor-width)',
      '--reka-hover-card-trigger-height': 'var(--reka-popper-anchor-height)',
    }),
  )

  return (
    <>
      {shouldRender.value ? (
        <PopperContent
          {...rest}
          contentElementRef={contentElement}
          present={props.forceMount || root.open.value}
          data-state={root.open.value ? 'open' : 'closed'}
          hidden={!visible.value}
          style={hoverStyle.value}
          onPointerEnter={mergeEventHandlers(
            onPointerEnter,
            handlePointerEnter,
          )}
          onPointerLeave={mergeEventHandlers(
            onPointerLeave,
            handlePointerLeave,
          )}
          onPointerDown={mergeEventHandlers(onPointerDown, handlePointerDown)}
          onPointerUp={mergeEventHandlers(onPointerUp, handlePointerUp)}
        >
          {children}
        </PopperContent>
      ) : null}
    </>
  )
}

import {
  computed,
  defineComponent,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'actview'
import { mergeEventHandlers, mergeStyle } from '../internal/merge'
import { useDismissableLayer } from '../internal/dismissableLayer'
import { containsTarget } from '../internal/dom'
import { usePresence } from '../internal/presence'
import { PopperContent } from '../internal/popper'
import type { PopperContentProps } from '../internal/popper'
import {
  useTooltipContext,
  useTooltipProviderContext,
} from './context'

export interface TooltipContentProps
  extends Omit<
    PopperContentProps,
    'present' | 'onPlaced' | 'contentElementRef' | 'role'
  > {
  forceMount?: boolean
  /** Accessible description used instead of the visible content text. */
  ariaLabel?: string
  onEscapeKeyDown?: (event: KeyboardEvent) => void
  onPointerDownOutside?: (event: PointerEvent) => void
  onFocusOutside?: (event: FocusEvent) => void
  onInteractOutside?: (event: PointerEvent | FocusEvent) => void
}

export const TooltipContent = defineComponent(function TooltipContent(
  props: TooltipContentProps,
) {
  const root = useTooltipContext('TooltipContent')
  const provider = useTooltipProviderContext('TooltipContent')
  const contentElement = ref<HTMLElement | null>(null)
  const resolvedId = computed(() => props.id ?? root.generatedContentId)
  const presence = usePresence(() => root.open.value, contentElement)

  watch(
    resolvedId,
    (id) => {
      root.contentId.value = id
    },
    { immediate: true, flush: 'sync' },
  )
  onBeforeUnmount(() => {
    root.contentId.value = root.generatedContentId
  })

  useDismissableLayer({
    element: contentElement,
    present: () => root.open.value,
    trackFocusOutside: () => true,
    isPointerDownIgnored: (event) =>
      containsTarget(root.trigger.value, event.target),
    isFocusOutsideIgnored: (event) =>
      containsTarget(root.trigger.value, event.target),
    onEscapeKeyDown: (event) => {
      props.onEscapeKeyDown?.(event)
    },
    onPointerDownOutside: (event) => {
      props.onPointerDownOutside?.(event)
    },
    onFocusOutside: (event) => {
      props.onFocusOutside?.(event)
      event.preventDefault()
    },
    onInteractOutside: (event) => {
      props.onInteractOutside?.(event)
    },
    onDismiss: () => {
      root.onClose()
    },
  })

  const handleScroll = (event: Event): void => {
    const target = event.target as Node | null
    const trigger = root.trigger.value
    if (!target || !trigger) return
    if (target === trigger.ownerDocument || target.contains(trigger)) {
      root.onClose()
    }
  }
  const handleOtherTooltip = (event: Event): void => {
    if ((event as CustomEvent).detail !== root.openEventId) root.onClose()
  }
  onMounted(() => {
    if (typeof window !== 'undefined') {
      window.addEventListener('scroll', handleScroll, true)
    }
    if (typeof document !== 'undefined') {
      document.addEventListener('tooltip.open', handleOtherTooltip)
    }
  })
  onBeforeUnmount(() => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('scroll', handleScroll, true)
    }
    if (typeof document !== 'undefined') {
      document.removeEventListener('tooltip.open', handleOtherTooltip)
    }
  })

  const handlePointerEnter = (event: PointerEvent): void => {
    if (event.pointerType === 'touch') return
    root.onContentEnter()
  }
  const handlePointerLeave = (event: PointerEvent): void => {
    if (event.pointerType === 'touch') return
    root.onContentLeave()
  }

  return () => {
    const shouldRender = props.forceMount || presence.mounted.value
    if (!shouldRender) return null
    const visible =
      props.forceMount ||
      root.open.value ||
      presence.leaving.value
    const {
      forceMount: _forceMount,
      ariaLabel,
      onEscapeKeyDown: _onEscapeKeyDown,
      onPointerDownOutside: _onPointerDownOutside,
      onFocusOutside: _onFocusOutside,
      onInteractOutside: _onInteractOutside,
      id: _id,
      style,
      children,
      onPointerEnter,
      onPointerLeave,
      ...rest
    } = props

    const providerDefaults = provider.content.value ?? {}
    const defaults: Record<string, any> = {
      side: 'top',
      sideOffset: 0,
      align: 'center',
      avoidCollisions: true,
      collisionBoundary: [],
      collisionPadding: 0,
      arrowPadding: 0,
      sticky: 'partial',
      hideWhenDetached: false,
    }
    for (const key of [
      'side',
      'sideOffset',
      'align',
      'alignOffset',
      'avoidCollisions',
      'collisionBoundary',
      'collisionPadding',
      'arrowPadding',
      'hideShiftedArrow',
      'sticky',
      'hideWhenDetached',
      'positionStrategy',
      'updatePositionStrategy',
      'reference',
      'dir',
    ] as const) {
      if (providerDefaults[key] !== undefined) {
        defaults[key] = providerDefaults[key]
      }
    }
    const popperProps: Record<string, any> = { ...defaults }
    for (const key of Object.keys(rest)) {
      const value = (rest as Record<string, any>)[key]
      if (value !== undefined) popperProps[key] = value
    }
    const tooltipStyle = mergeStyle(style, {
      '--reka-tooltip-content-transform-origin':
        'var(--reka-popper-transform-origin)',
      '--reka-tooltip-content-available-width':
        'var(--reka-popper-available-width)',
      '--reka-tooltip-content-available-height':
        'var(--reka-popper-available-height)',
      '--reka-tooltip-trigger-width': 'var(--reka-popper-anchor-width)',
      '--reka-tooltip-trigger-height': 'var(--reka-popper-anchor-height)',
    })

    return (
      <PopperContent
        {...popperProps}
        contentElementRef={contentElement}
        present={props.forceMount || root.open.value}
        id={resolvedId.value}
        role="tooltip"
        aria-label={ariaLabel}
        data-state={root.stateAttribute.value}
        hidden={!visible}
        style={tooltipStyle}
        onPointerEnter={mergeEventHandlers(onPointerEnter, handlePointerEnter)}
        onPointerLeave={mergeEventHandlers(onPointerLeave, handlePointerLeave)}
      >
        {children}
      </PopperContent>
    )
  }
}, 'TooltipContent')

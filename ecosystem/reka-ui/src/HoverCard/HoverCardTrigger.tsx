import {
  defineComponent,
  onBeforeUnmount,
  ref,
  watch,
} from 'actview'
import type { ReferenceElement } from '@floating-ui/dom'
import { mergeEventHandlers } from '../internal/merge'
import { usePopperAnchor } from '../internal/popper'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useHoverCardContext } from './context'

export interface HoverCardTriggerProps extends PrimitiveProps {
  reference?: ReferenceElement
}

export const HoverCardTrigger = defineComponent(function HoverCardTrigger(
  props: HoverCardTriggerProps,
) {
  const root = useHoverCardContext('HoverCardTrigger')
  const elementRef = ref<HTMLElement | null>(null)
  const openRequester = {}
  usePopperAnchor(elementRef, () => props.reference)
  watch(
    elementRef,
    (element) => {
      root.triggerElement.value = element as HTMLElement | null
    },
    { immediate: true, flush: 'sync' },
  )
  onBeforeUnmount(() => {
    if (root.triggerElement.value === elementRef.value) {
      root.triggerElement.value = null
    }
    root.onCancelOpen(openRequester)
  })

  const handlePointerEnter = (event: PointerEvent): void => {
    if (event.pointerType === 'touch') return
    root.onOpen(openRequester)
  }
  const handlePointerLeave = (event: PointerEvent): void => {
    if (event.pointerType === 'touch') return
    root.onClose()
  }
  const handlePointerUp = (event: PointerEvent): void => {
    if (!root.enableTouch.value || event.pointerType !== 'touch') return
    if (root.open.value) root.onDismiss()
    else root.onOpenChange(true)
  }
  const handleFocus = (): void => {
    root.onOpen(openRequester)
  }
  const handleBlur = (): void => {
    root.onClose()
  }

  return () => {
    const {
      as = 'a',
      asChild = false,
      reference: _reference,
      children,
      onPointerEnter,
      onPointerLeave,
      onPointerUp,
      onFocus,
      onBlur,
      ...rest
    } = props
    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        elementRef={elementRef}
        data-grace-area-trigger=""
        data-state={root.open.value ? 'open' : 'closed'}
        onPointerEnter={mergeEventHandlers(onPointerEnter, handlePointerEnter)}
        onPointerLeave={mergeEventHandlers(onPointerLeave, handlePointerLeave)}
        onPointerUp={mergeEventHandlers(onPointerUp, handlePointerUp)}
        onFocus={mergeEventHandlers(onFocus, handleFocus)}
        onBlur={mergeEventHandlers(onBlur, handleBlur)}
      >
        {children}
      </Primitive>
    )
  }
}, 'HoverCardTrigger')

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
import { useTooltipContext } from './context'

export interface TooltipTriggerProps extends PrimitiveProps {
  reference?: ReferenceElement
}

export const TooltipTrigger = defineComponent(function TooltipTrigger(
  props: TooltipTriggerProps,
) {
  const root = useTooltipContext('TooltipTrigger')
  const elementRef = ref<HTMLElement | null>(null)
  const isPointerDown = ref(false)
  const hasPointerMoveOpened = ref(false)
  let pointerUpTimer: number | undefined
  usePopperAnchor(elementRef, () => props.reference)
  watch(
    elementRef,
    (element) => {
      root.onTriggerChange(element as HTMLElement | null)
    },
    { immediate: true, flush: 'sync' },
  )

  const handlePointerUp = (): void => {
    pointerUpTimer = window.setTimeout(() => {
      isPointerDown.value = false
      pointerUpTimer = undefined
    }, 1)
  }
  onBeforeUnmount(() => {
    document.removeEventListener('pointerup', handlePointerUp)
    if (pointerUpTimer !== undefined) window.clearTimeout(pointerUpTimer)
    if (root.trigger.value === elementRef.value) root.onTriggerChange(null)
  })

  const handlePointerDown = (): void => {
    if (root.open.value && !root.disableClosingTrigger.value) {
      root.onClose()
    }
    isPointerDown.value = true
    document.addEventListener('pointerup', handlePointerUp, { once: true })
  }
  const handlePointerMove = (event: PointerEvent): void => {
    if (event.pointerType === 'touch') return
    if (!hasPointerMoveOpened.value) {
      root.onTriggerEnter()
      hasPointerMoveOpened.value = true
    }
  }
  const handlePointerLeave = (): void => {
    root.onTriggerLeave()
    hasPointerMoveOpened.value = false
  }
  const handleFocus = (event: FocusEvent): void => {
    if (isPointerDown.value) return
    if (
      root.ignoreNonKeyboardFocus.value &&
      !(event.target as HTMLElement | null)?.matches?.(':focus-visible')
    ) {
      return
    }
    root.onOpen()
  }
  const handleBlur = (): void => {
    root.onClose()
  }
  const handleClick = (): void => {
    if (!root.disableClosingTrigger.value) root.onClose()
  }

  return () => {
    const {
      as = 'button',
      asChild = false,
      reference: _reference,
      children,
      onClick,
      onFocus,
      onBlur,
      onPointerMove,
      onPointerLeave,
      onPointerDown,
      ...rest
    } = props
    const disabled = root.disabled.value
    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        elementRef={elementRef}
        aria-describedby={root.open.value ? root.contentId.value : undefined}
        data-state={root.stateAttribute.value}
        data-grace-area-trigger=""
        onClick={disabled ? onClick : mergeEventHandlers(onClick, handleClick)}
        onFocus={disabled ? onFocus : mergeEventHandlers(onFocus, handleFocus)}
        onBlur={disabled ? onBlur : mergeEventHandlers(onBlur, handleBlur)}
        onPointerMove={
          disabled
            ? onPointerMove
            : mergeEventHandlers(onPointerMove, handlePointerMove)
        }
        onPointerLeave={
          disabled
            ? onPointerLeave
            : mergeEventHandlers(onPointerLeave, handlePointerLeave)
        }
        onPointerDown={
          disabled
            ? onPointerDown
            : mergeEventHandlers(onPointerDown, handlePointerDown)
        }
      >
        {children}
      </Primitive>
    )
  }
}, 'TooltipTrigger')

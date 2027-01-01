import {
  computed,
  defineComponent,
  onBeforeUnmount,
  ref,
  watch,
} from 'actview'
import { mergeEventHandlers } from '../internal/merge'
import { usePopperAnchor } from '../internal/popper'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { usePopoverContext } from './context'

export interface PopoverTriggerProps extends PrimitiveProps {
  disabled?: boolean
}

export const PopoverTrigger = defineComponent(function PopoverTrigger(
  props: PopoverTriggerProps,
) {
  const context = usePopoverContext('PopoverTrigger')
  const elementRef = ref<HTMLElement | null>(null)
  const resolvedId = computed(
    () => props.id ?? context.generatedTriggerId,
  )
  watch(
    resolvedId,
    (id) => {
      context.triggerId.value = id
    },
    { immediate: true, flush: 'sync' },
  )
  watch(
    elementRef,
    (element) => {
      context.triggerElement.value = element as HTMLElement | null
    },
    { immediate: true, flush: 'sync' },
  )
  onBeforeUnmount(() => {
    context.triggerId.value = context.generatedTriggerId
    context.triggerElement.value = null
  })
  usePopperAnchor(
    elementRef,
    undefined,
    () => !context.hasCustomAnchor.value,
  )

  const handleClick = (event: MouseEvent): void => {
    if (event.defaultPrevented || props.disabled === true) return
    context.onOpenChange(!context.open.value)
  }

  return () => {
    const {
      as = 'button',
      asChild = false,
      disabled,
      id: _id,
      children,
      onClick,
      ...rest
    } = props
    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        elementRef={elementRef}
        id={resolvedId.value}
        disabled={disabled === true ? true : undefined}
        aria-haspopup="dialog"
        aria-expanded={context.open.value}
        aria-controls={context.open.value ? context.contentId.value : undefined}
        data-state={context.open.value ? 'open' : 'closed'}
        onClick={mergeEventHandlers(onClick, handleClick)}
      >
        {children}
      </Primitive>
    )
  }
}, 'PopoverTrigger')

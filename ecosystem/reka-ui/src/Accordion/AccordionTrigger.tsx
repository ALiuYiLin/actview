import {
  computed,
  defineComponent,
  onBeforeUnmount,
  watch,
} from 'actview'
import { mergeEventHandlers } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import {
  useAccordionItemContext,
  useAccordionRootContext,
} from './context'

export interface AccordionTriggerProps extends PrimitiveProps {}

export const AccordionTrigger = defineComponent(function AccordionTrigger(
  props: AccordionTriggerProps,
) {
  const root = useAccordionRootContext('AccordionTrigger')
  const item = useAccordionItemContext('AccordionTrigger')
  const resolvedTriggerId = computed(
    () => props.id ?? item.generatedTriggerId,
  )
  watch(
    resolvedTriggerId,
    (id) => {
      item.triggerId.value = id
    },
    { immediate: true, flush: 'sync' },
  )
  onBeforeUnmount(() => {
    item.triggerId.value = item.generatedTriggerId
  })

  const handleClick = (event: MouseEvent): void => {
    if (event.defaultPrevented || item.disabled.value) return
    root.changeModelValue(item.value)
  }
  const handleKeyDown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || item.disabled.value) return
    if (event.key !== 'Enter' && event.key !== ' ') return
    const target = event.target as HTMLElement | null
    if (target?.tagName === 'BUTTON' || target?.tagName === 'INPUT') return
    event.preventDefault()
    root.changeModelValue(item.value)
  }

  return () => {
    const {
      as = 'button',
      asChild = false,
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
        id={resolvedTriggerId.value}
        data-reka-accordion-trigger=""
        aria-controls={item.contentId.value}
        aria-expanded={item.open.value}
        aria-disabled={item.disabled.value ? 'true' : undefined}
        data-state={item.open.value ? 'open' : 'closed'}
        data-disabled={item.disabled.value ? '' : undefined}
        data-orientation={root.orientation.value}
        disabled={item.disabled.value ? true : undefined}
        onClick={mergeEventHandlers(onClick, handleClick)}
        onKeyDown={mergeEventHandlers(onKeyDown, handleKeyDown)}
      >
        {children}
      </Primitive>
    )
  }
}, 'AccordionTrigger')

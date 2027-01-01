import { defineComponent } from 'actview'
import { mergeEventHandlers } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useCollapsibleContext } from './context'

export interface CollapsibleTriggerProps extends PrimitiveProps {}

export const CollapsibleTrigger = defineComponent(function CollapsibleTrigger(
  props: CollapsibleTriggerProps,
) {
  const context = useCollapsibleContext('CollapsibleTrigger')
  const handleClick = (event: MouseEvent): void => {
    if (event.defaultPrevented) return
    context.toggle()
  }
  return () => {
    const {
      as = 'button',
      asChild = false,
      children,
      onClick,
      ...rest
    } = props
    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        aria-controls={context.contentId.value}
        aria-expanded={context.open.value}
        data-state={context.open.value ? 'open' : 'closed'}
        data-disabled={context.disabled.value ? '' : undefined}
        disabled={context.disabled.value ? true : undefined}
        onClick={mergeEventHandlers(onClick, handleClick)}
      >
        {children}
      </Primitive>
    )
  }
}, 'CollapsibleTrigger')

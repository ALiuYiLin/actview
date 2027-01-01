import { ref } from 'actview'
import { mergeStyle } from '../internal/merge'
import { usePresence } from '../internal/presence'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useCheckboxContext } from './context'
import { getState } from './utils'

export interface CheckboxIndicatorProps extends PrimitiveProps {
  /** Keep the indicator mounted even when unchecked (consumer controls visibility). */
  forceMount?: boolean
}

export function CheckboxIndicator(props: CheckboxIndicatorProps) {
  const {
    as = 'span',
    asChild = false,
    forceMount = false,
    style,
    children,
    ...rest
  } = props
  const context = useCheckboxContext('CheckboxIndicator')
  const elementRef = ref<Element | null>(null)
  const presence = usePresence(
    () => context.state.value !== false,
    elementRef,
  )

  return (
    <>
      {forceMount || presence.mounted.value ? (
        <Primitive
          {...rest}
          as={as}
          asChild={asChild}
          elementRef={elementRef}
          data-state={getState(context.state.value)}
          data-disabled={context.disabled.value ? '' : undefined}
          style={mergeStyle(style, { pointerEvents: 'none' })}
        >
          {children}
        </Primitive>
      ) : null}
    </>
  )
}

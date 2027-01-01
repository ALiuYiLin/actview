import { defineComponent, ref } from 'actview'
import { usePresence } from '../internal/presence'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useRadioGroupItemContext } from './context'

export interface RadioGroupIndicatorProps extends PrimitiveProps {
  forceMount?: boolean
}

export const RadioGroupIndicator = defineComponent(function RadioGroupIndicator(
  props: RadioGroupIndicatorProps,
) {
  const item = useRadioGroupItemContext('RadioGroupIndicator')
  const elementRef = ref<Element | null>(null)
  const presence = usePresence(() => item.checked.value, elementRef)

  return () => {
    const {
      as = 'span',
      asChild = false,
      forceMount = false,
      children,
      ...rest
    } = props
    if (!forceMount && !presence.mounted.value) return null
    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        elementRef={elementRef}
        data-state={item.checked.value ? 'checked' : 'unchecked'}
        data-disabled={item.disabled.value ? '' : undefined}
      >
        {children}
      </Primitive>
    )
  }
}, 'RadioGroupIndicator')

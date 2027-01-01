import { defineComponent, ref } from 'actview'
import { usePresence } from '../internal/presence'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useSelectItemContext } from './context'

export interface SelectItemIndicatorProps extends PrimitiveProps {
  forceMount?: boolean
}

export const SelectItemIndicator = defineComponent(
  function SelectItemIndicator(props: SelectItemIndicatorProps) {
    const item = useSelectItemContext('SelectItemIndicator')
    const elementRef = ref<Element | null>(null)
    const presence = usePresence(
      () => props.forceMount === true || item.isSelected.value,
      elementRef,
    )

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
          aria-hidden="true"
          data-state={item.isSelected.value ? 'checked' : 'unchecked'}
        >
          {children}
        </Primitive>
      )
    }
  },
  'SelectItemIndicator',
)

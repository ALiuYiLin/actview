import { computed, ref } from 'actview'
import { usePresence } from '../internal/presence'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useSelectItemContext } from './context'

export interface SelectItemIndicatorProps extends PrimitiveProps {
  forceMount?: boolean
}

export function SelectItemIndicator(
  props: SelectItemIndicatorProps,
) {
  const {
    as = 'span',
    asChild = false,
    forceMount = false,
    children,
    ...rest
  } = props
  const item = useSelectItemContext('SelectItemIndicator')
  const elementRef = ref<Element | null>(null)
  const presence = usePresence(
    () => forceMount === true || item.isSelected.value,
    elementRef,
  )
  const shouldRender = computed(
    () => forceMount || presence.mounted.value,
  )

  return (
    <>
      {shouldRender.value ? (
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
      ) : null}
    </>
  )
}

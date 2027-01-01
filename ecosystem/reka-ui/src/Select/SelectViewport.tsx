import {
  defineComponent,
  onBeforeUnmount,
  ref,
  watch,
} from 'actview'
import { mergeStyle } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useSelectContentContext } from './context'

export interface SelectViewportProps extends PrimitiveProps {
  nonce?: string
}

export const SelectViewport = defineComponent(function SelectViewport(
  props: SelectViewportProps,
) {
  const content = useSelectContentContext()
  const elementRef = ref<HTMLElement | null>(null)
  watch(
    elementRef,
    (element) => {
      content.onViewportChange(element)
    },
    { immediate: true, flush: 'sync' },
  )
  onBeforeUnmount(() => {
    if (content.viewport.value === elementRef.value) {
      content.onViewportChange(null)
    }
  })
  return () => {
    const {
      as = 'div',
      asChild = false,
      nonce: _nonce,
      children,
      style,
      ...rest
    } = props
    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        elementRef={elementRef}
        data-reka-select-viewport=""
        role="presentation"
        style={mergeStyle(style, {
          position: 'relative',
          flex: 1,
          overflow: 'hidden auto',
        })}
      >
        {children}
      </Primitive>
    )
  }
}, 'SelectViewport')

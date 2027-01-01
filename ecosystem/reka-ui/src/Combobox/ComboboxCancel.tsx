import { defineComponent } from 'actview'
import { mergeEventHandlers } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useComboboxRootContext } from './context'

export interface ComboboxCancelProps extends PrimitiveProps {}

export const ComboboxCancel = defineComponent(function ComboboxCancel(
  props: ComboboxCancelProps,
) {
  const root = useComboboxRootContext('ComboboxCancel')
  const handleClick = (event: MouseEvent): void => {
    if (event.defaultPrevented) return
    const input = root.inputElement.value
    if (input) {
      input.value = ''
      input.focus()
    }
    root.requestSetInputText('')
    if (root.resetModelValueOnClear.value) {
      root.modelValue.value = root.getClearValue()
    }
    root.filterSearch.value = ''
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
        type={as === 'button' ? 'button' : undefined}
        tabIndex={-1}
        onClick={mergeEventHandlers(onClick, handleClick)}
      >
        {children}
      </Primitive>
    )
  }
}, 'ComboboxCancel')

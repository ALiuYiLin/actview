import { defineComponent } from 'actview'
import { PopperArrow } from '../internal/popper'
import type { PopperArrowProps } from '../internal/popper'
import { useSelectContentContext } from './context'

export interface SelectArrowProps extends PopperArrowProps {}

export const SelectArrow = defineComponent(function SelectArrow(
  props: SelectArrowProps,
) {
  const content = useSelectContentContext()
  return () => {
    if (content.position !== 'popper') return null
    return <PopperArrow {...props} />
  }
}, 'SelectArrow')

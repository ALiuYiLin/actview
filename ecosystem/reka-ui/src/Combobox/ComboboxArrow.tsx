import { defineComponent } from 'actview'
import { PopperArrow } from '../internal/popper'
import type { PopperArrowProps } from '../internal/popper'
import {
  useComboboxContentContext,
  useComboboxRootContext,
} from './context'

export interface ComboboxArrowProps extends PopperArrowProps {}

export const ComboboxArrow = defineComponent(function ComboboxArrow(
  props: ComboboxArrowProps,
) {
  const root = useComboboxRootContext('ComboboxArrow')
  const content = useComboboxContentContext('ComboboxArrow')
  return () => {
    if (!root.open.value || !content || content.position.value !== 'popper') {
      return null
    }
    return <PopperArrow width={10} height={5} as="svg" {...props} />
  }
}, 'ComboboxArrow')

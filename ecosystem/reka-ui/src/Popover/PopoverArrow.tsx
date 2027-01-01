import { defineComponent } from 'actview'
import { PopperArrow } from '../internal/popper'
import type { PopperArrowProps } from '../internal/popper'

export interface PopoverArrowProps extends PopperArrowProps {}

export const PopoverArrow = defineComponent(function PopoverArrow(
  props: PopoverArrowProps,
) {
  return () => <PopperArrow {...props} />
}, 'PopoverArrow')

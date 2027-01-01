import { defineComponent } from 'actview'
import { PopperArrow } from '../internal/popper'
import type { PopperArrowProps } from '../internal/popper'

export interface TooltipArrowProps extends PopperArrowProps {}

export const TooltipArrow = defineComponent(function TooltipArrow(
  props: TooltipArrowProps,
) {
  return () => <PopperArrow {...props} />
}, 'TooltipArrow')

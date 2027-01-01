import { PopperArrow } from '../internal/popper'
import type { PopperArrowProps } from '../internal/popper'

export interface TooltipArrowProps extends PopperArrowProps {}

export function TooltipArrow(props: TooltipArrowProps) {
  return <PopperArrow {...props} />
}

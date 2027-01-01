import { PopperArrow } from '../internal/popper'
import type { PopperArrowProps } from '../internal/popper'

export interface PopoverArrowProps extends PopperArrowProps {}

export function PopoverArrow(props: PopoverArrowProps) {
  return <PopperArrow {...props} />
}

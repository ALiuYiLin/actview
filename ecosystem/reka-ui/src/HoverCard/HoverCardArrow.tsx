import { PopperArrow } from '../internal/popper'
import type { PopperArrowProps } from '../internal/popper'

export interface HoverCardArrowProps extends PopperArrowProps {}

export function HoverCardArrow(props: HoverCardArrowProps) {
  return <PopperArrow {...props} />
}

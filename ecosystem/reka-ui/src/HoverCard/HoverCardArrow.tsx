import { defineComponent } from 'actview'
import { PopperArrow } from '../internal/popper'
import type { PopperArrowProps } from '../internal/popper'

export interface HoverCardArrowProps extends PopperArrowProps {}

export const HoverCardArrow = defineComponent(function HoverCardArrow(
  props: HoverCardArrowProps,
) {
  return () => <PopperArrow {...props} />
}, 'HoverCardArrow')

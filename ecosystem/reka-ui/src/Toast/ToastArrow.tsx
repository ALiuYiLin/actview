import { PopperArrow } from '../internal/popper'
import type { PrimitiveProps } from '../internal/primitive'

export interface ToastArrowProps extends PrimitiveProps {
  /**
   * The width of the arrow in pixels.
   * @defaultValue 10
   */
  width?: number
  /**
   * The height of the arrow in pixels.
   * @defaultValue 5
   */
  height?: number
}

export function ToastArrow(props: ToastArrowProps) {
  const { ...rest } = props
  return <PopperArrow {...rest} />
}

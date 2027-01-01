import { PopperArrow } from '../internal/popper'
import type { PopperArrowProps } from '../internal/popper'
import { useSelectContentContext } from './context'

export interface SelectArrowProps extends PopperArrowProps {}

export function SelectArrow(props: SelectArrowProps) {
  const content = useSelectContentContext()
  return (
    <>
      {content.position === 'popper' ? <PopperArrow {...props} /> : null}
    </>
  )
}

import { Separator } from '../Separator'
import type { PrimitiveProps } from '../internal/primitive'
import { useToolbarContext } from './context'

export interface ToolbarSeparatorProps extends PrimitiveProps {}

export function ToolbarSeparator(props: ToolbarSeparatorProps) {
  const { as, asChild = false, children, ...rest } = props
  const context = useToolbarContext('ToolbarSeparator')
  return (
    <Separator
      {...rest}
      as={as}
      asChild={asChild}
      orientation={context.orientation.value}
    >
      {children}
    </Separator>
  )
}

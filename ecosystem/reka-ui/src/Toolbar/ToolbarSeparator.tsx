import { defineComponent } from 'actview'
import { Separator } from '../Separator'
import type { PrimitiveProps } from '../internal/primitive'
import { useToolbarContext } from './context'

export interface ToolbarSeparatorProps extends PrimitiveProps {}

export const ToolbarSeparator = defineComponent(function ToolbarSeparator(
  props: ToolbarSeparatorProps,
) {
  const context = useToolbarContext('ToolbarSeparator')
  return () => {
    const { as, asChild = false, children, ...rest } = props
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
}, 'ToolbarSeparator')

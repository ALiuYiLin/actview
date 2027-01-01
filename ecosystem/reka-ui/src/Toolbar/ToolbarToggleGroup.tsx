import { defineComponent } from 'actview'
import { ToggleGroupRoot } from '../ToggleGroup'
import type { ToggleGroupRootProps } from '../ToggleGroup'
import { useToolbarContext } from './context'

export interface ToolbarToggleGroupProps extends ToggleGroupRootProps {}

export const ToolbarToggleGroup = defineComponent(function ToolbarToggleGroup(
  props: ToolbarToggleGroupProps,
) {
  const context = useToolbarContext('ToolbarToggleGroup')
  return () => (
    <ToggleGroupRoot
      {...props}
      rovingFocus={false}
      orientation={context.orientation.value}
      dir={context.dir.value}
      data-orientation={context.orientation.value}
    />
  )
}, 'ToolbarToggleGroup')

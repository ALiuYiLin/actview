import { defineComponent } from 'actview'
import { createElement } from '@actview/jsx'
import { ToggleGroupItem as RekaToggleGroupItem, ToggleGroupRoot } from '@actview/reka-ui/toggle-group'
import type {
  ToggleGroupItemProps as RekaToggleGroupItemProps,
  ToggleGroupRootProps,
} from '@actview/reka-ui/toggle-group'

export type { ToggleGroupRootProps } from '@actview/reka-ui/toggle-group'
export type ToggleGroupVariant = 'default' | 'outline'
export type ToggleGroupSize = 'default' | 'sm' | 'lg'

export interface ToggleGroupProps extends ToggleGroupRootProps {
  variant?: ToggleGroupVariant
  size?: ToggleGroupSize
}

export interface ToggleGroupItemProps extends RekaToggleGroupItemProps {
  variant?: ToggleGroupVariant
  size?: ToggleGroupSize
}

export const ToggleGroup = defineComponent(function ToggleGroup(
  props: ToggleGroupProps,
) {
  return () => {
    const {
      class: className,
      variant = 'default',
      size = 'default',
      ...rest
    } = props
    return createElement(ToggleGroupRoot, {
      ...rest,
      'data-slot': 'toggle-group',
      'data-variant': variant,
      'data-size': size,
      class: ['sd-toggle-group', className],
    })
  }
}, 'ToggleGroup')

export const ToggleGroupItem = defineComponent(function ToggleGroupItem(
  props: ToggleGroupItemProps,
) {
  return () => {
    const {
      class: className,
      variant,
      size,
      ...rest
    } = props
    return createElement(RekaToggleGroupItem, {
      ...rest,
      'data-slot': 'toggle-group-item',
      ...(variant ? { 'data-variant': variant } : {}),
      ...(size ? { 'data-size': size } : {}),
      class: ['sd-toggle-group-item', className],
    })
  }
}, 'ToggleGroupItem')

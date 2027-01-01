import { defineComponent } from 'actview'
import { createElement } from '@actview/jsx'
import { Toggle as RekaToggle } from '@actview/reka-ui/toggle'
import type { ToggleProps as RekaToggleProps } from '@actview/reka-ui/toggle'

export type ToggleVariant = 'default' | 'outline'
export type ToggleSize = 'default' | 'sm' | 'lg'

export interface ToggleProps extends RekaToggleProps {
  variant?: ToggleVariant
  size?: ToggleSize
}

export const Toggle = defineComponent(function Toggle(props: ToggleProps) {
  return () => {
    const {
      class: className,
      variant = 'default',
      size = 'default',
      ...rest
    } = props
    return createElement(RekaToggle, {
      ...rest,
      'data-slot': 'toggle',
      'data-variant': variant,
      'data-size': size,
      class: ['sd-toggle', className],
    })
  }
}, 'Toggle')

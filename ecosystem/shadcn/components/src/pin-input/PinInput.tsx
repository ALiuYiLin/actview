import { defineComponent } from 'actview'
import { createElement } from '@actview/jsx'
import type { ClassValue, Component, ComponentFunction, HTMLAttributes } from '@actview/jsx'
import {
  PinInputInput,
  PinInputRoot,
} from '@actview/reka-ui/pin-input'

function styled<P extends Record<string, any>>(base: ComponentFunction<P> | Component<P>, slot: string) {
  return defineComponent(function StyledPart(props: P) {
    return () => {
      const { class: className, ...rest } = props as P & { class?: ClassValue }
      return createElement(base, {
        ...rest,
        'data-slot': slot,
        class: ['sd-' + slot, className],
      })
    }
  }, slot)
}

export type {
  PinInputInputProps,
  PinInputRootProps as PinInputProps,
} from '@actview/reka-ui/pin-input'
export const PinInput = styled(PinInputRoot, 'pin-input')
export const PinInputSlot = styled(PinInputInput, 'pin-input-slot')

export interface PinInputGroupProps extends HTMLAttributes {
  class?: any
}

export function PinInputGroup(props: PinInputGroupProps) {
  const { class: className, children, ...rest } = props
  return (
    <div {...rest} data-slot="pin-input-group" class={['sd-pin-input-group', className]}>
      {children}
    </div>
  )
}

export function PinInputSeparator(props: PinInputGroupProps) {
  const { class: className, children, ...rest } = props
  return (
    <div {...rest} role="presentation" data-slot="pin-input-separator" class={['sd-pin-input-separator', className]}>
      {children ?? '–'}
    </div>
  )
}

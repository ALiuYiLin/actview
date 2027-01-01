import type { HTMLAttributes } from '@actview/jsx'

export interface PinInputGroupProps extends HTMLAttributes {
  class?: any
}

export function PinInputGroup(props: PinInputGroupProps) {
  const { class: className, children, ...rest } = props
  return (
    <div
      {...rest}
      data-slot="pin-input-group"
      class={['sd-pin-input-group', className]}
    >
      {children}
    </div>
  )
}

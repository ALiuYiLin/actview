import type { PinInputGroupProps } from './PinInputGroup'

export function PinInputSeparator(props: PinInputGroupProps) {
  const { class: className, children, ...rest } = props
  return (
    <div
      {...rest}
      role="presentation"
      data-slot="pin-input-separator"
      class={['sd-pin-input-separator', className]}
    >
      {children ?? '–'}
    </div>
  )
}

import type { HTMLAttributes } from '@actview/jsx'

export function PopoverHeader(props: HTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <div
      {...rest}
      data-slot="popover-header"
      class={['sd-popover-header', className]}
    >
      {children}
    </div>
  )
}

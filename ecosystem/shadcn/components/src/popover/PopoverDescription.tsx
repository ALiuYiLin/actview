import type { HTMLAttributes } from '@actview/jsx'

export function PopoverDescription(props: HTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <div
      {...rest}
      data-slot="popover-description"
      class={['sd-popover-description', className]}
    >
      {children}
    </div>
  )
}

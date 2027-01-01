import type { HTMLAttributes } from '@actview/jsx'

export function PopoverTitle(props: HTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <div
      {...rest}
      data-slot="popover-title"
      class={['sd-popover-title', className]}
    >
      {children}
    </div>
  )
}

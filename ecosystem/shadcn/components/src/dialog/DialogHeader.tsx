import type { HTMLAttributes } from '@actview/jsx'

export interface DialogHeaderProps extends HTMLAttributes {}

export function DialogHeader(props: DialogHeaderProps) {
  const { class: className, children, ...rest } = props
  return (
    <div
      {...rest}
      data-slot="dialog-header"
      class={['sd-dialog-header', className]}
    >
      {children}
    </div>
  )
}

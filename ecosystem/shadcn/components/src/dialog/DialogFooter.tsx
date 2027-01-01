import type { HTMLAttributes } from '@actview/jsx'

export interface DialogFooterProps extends HTMLAttributes {}

export function DialogFooter(props: DialogFooterProps) {
  const { class: className, children, ...rest } = props
  return (
    <div
      {...rest}
      data-slot="dialog-footer"
      class={['sd-dialog-footer', className]}
    >
      {children}
    </div>
  )
}

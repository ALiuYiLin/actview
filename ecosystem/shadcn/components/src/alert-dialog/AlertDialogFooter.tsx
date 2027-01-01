import type { HTMLAttributes } from '@actview/jsx'

export function AlertDialogFooter(props: HTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <div
      {...rest}
      data-slot="alert-dialog-footer"
      class={['sd-alert-dialog-footer', className]}
    >
      {children}
    </div>
  )
}

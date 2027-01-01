import type { HTMLAttributes } from '@actview/jsx'

export function AlertDialogHeader(props: HTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <div
      {...rest}
      data-slot="alert-dialog-header"
      class={['sd-alert-dialog-header', className]}
    >
      {children}
    </div>
  )
}

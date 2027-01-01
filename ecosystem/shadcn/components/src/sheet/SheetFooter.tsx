import type { HTMLAttributes } from '@actview/jsx'

export function SheetFooter(props: HTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <div
      {...rest}
      data-slot="sheet-footer"
      class={['sd-sheet-footer', className]}
    >
      {children}
    </div>
  )
}

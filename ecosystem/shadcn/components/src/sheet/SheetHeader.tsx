import type { HTMLAttributes } from '@actview/jsx'

export function SheetHeader(props: HTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <div
      {...rest}
      data-slot="sheet-header"
      class={['sd-sheet-header', className]}
    >
      {children}
    </div>
  )
}

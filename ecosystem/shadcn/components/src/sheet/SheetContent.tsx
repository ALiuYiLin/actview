import { DialogContent } from '@actview/reka-ui/dialog'
import type { DialogContentProps } from '@actview/reka-ui/dialog'

export type SheetSide = 'top' | 'right' | 'bottom' | 'left'

export interface SheetContentProps extends DialogContentProps {
  side?: SheetSide
}

export function SheetContent(props: SheetContentProps) {
  const {
    class: className,
    side = 'right',
    children,
    ...rest
  } = props
  return (
    <DialogContent
      {...rest}
      data-slot="sheet-content"
      data-side={side}
      class={['sd-sheet-content', className]}
    >
      {children}
    </DialogContent>
  )
}

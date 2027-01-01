import { defineComponent } from 'actview'
import { createElement } from '@actview/jsx'
import type { ClassValue, Component, ComponentFunction, HTMLAttributes } from '@actview/jsx'
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from '@actview/reka-ui/dialog'
import type { DialogContentProps } from '@actview/reka-ui/dialog'

function styled<P extends Record<string, any>>(base: ComponentFunction<P> | Component<P>, slot: string) {
  return defineComponent(function StyledPart(props: P) {
    return () => {
      const { class: className, ...rest } = props as P & { class?: ClassValue }
      return createElement(base, {
        ...rest,
        'data-slot': slot,
        class: ['sd-' + slot, className],
      })
    }
  }, slot)
}

export type {
  DialogCloseProps as SheetCloseProps,
  DialogDescriptionProps as SheetDescriptionProps,
  DialogOverlayProps as SheetOverlayProps,
  DialogPortalProps as SheetPortalProps,
  DialogRootProps as SheetProps,
  DialogTitleProps as SheetTitleProps,
  DialogTriggerProps as SheetTriggerProps,
} from '@actview/reka-ui/dialog'

export type SheetSide = 'top' | 'right' | 'bottom' | 'left'
export interface SheetContentProps extends DialogContentProps {
  side?: SheetSide
}

export const Sheet = DialogRoot
export const SheetPortal = DialogPortal
export const SheetTrigger = styled(DialogTrigger, 'sheet-trigger')
export const SheetClose = styled(DialogClose, 'sheet-close')
export const SheetOverlay = styled(DialogOverlay, 'sheet-overlay')
export const SheetTitle = styled(DialogTitle, 'sheet-title')
export const SheetDescription = styled(DialogDescription, 'sheet-description')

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

export function SheetHeader(props: HTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <div {...rest} data-slot="sheet-header" class={['sd-sheet-header', className]}>
      {children}
    </div>
  )
}

export function SheetFooter(props: HTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <div {...rest} data-slot="sheet-footer" class={['sd-sheet-footer', className]}>
      {children}
    </div>
  )
}

import { defineComponent } from 'actview'
import { createElement } from '@actview/jsx'
import type { ClassValue, Component, ComponentFunction, HTMLAttributes } from '@actview/jsx'
import {
  DialogClose as RekaDialogClose,
  DialogContent as RekaDialogContent,
  DialogDescription as RekaDialogDescription,
  DialogOverlay as RekaDialogOverlay,
  DialogTrigger as RekaDialogTrigger,
  DialogTitle as RekaDialogTitle,
} from '@actview/reka-ui/dialog'
import type {
  DialogContentProps as RekaDialogContentProps,
  DialogDescriptionProps as RekaDialogDescriptionProps,
  DialogOverlayProps as RekaDialogOverlayProps,
  DialogTitleProps as RekaDialogTitleProps,
} from '@actview/reka-ui/dialog'
export { DialogRoot as Dialog, DialogPortal } from '@actview/reka-ui/dialog'
export type {
  DialogRootProps as DialogProps,
  DialogPortalProps,
  DialogTriggerProps,
  DialogCloseProps,
} from '@actview/reka-ui/dialog'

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

export const DialogTrigger = styled(RekaDialogTrigger, 'dialog-trigger')
export const DialogClose = styled(RekaDialogClose, 'dialog-close')

export interface DialogContentProps extends RekaDialogContentProps {
  class?: ClassValue
}

export function DialogContent(props: DialogContentProps) {
  const { class: className, ...rest } = props
  return (
    <RekaDialogContent
      {...rest}
      data-slot="dialog-content"
      class={['sd-dialog-content', className]}
    />
  )
}

export interface DialogOverlayProps extends RekaDialogOverlayProps {
  class?: ClassValue
}

export function DialogOverlay(props: DialogOverlayProps) {
  const { class: className, ...rest } = props
  return (
    <RekaDialogOverlay
      {...rest}
      data-slot="dialog-overlay"
      class={['sd-dialog-overlay', className]}
    />
  )
}

export interface DialogTitleProps extends RekaDialogTitleProps {
  class?: ClassValue
}

export function DialogTitle(props: DialogTitleProps) {
  const { class: className, ...rest } = props
  return (
    <RekaDialogTitle
      {...rest}
      data-slot="dialog-title"
      class={['sd-dialog-title', className]}
    />
  )
}

export interface DialogDescriptionProps extends RekaDialogDescriptionProps {
  class?: ClassValue
}

export function DialogDescription(props: DialogDescriptionProps) {
  const { class: className, ...rest } = props
  return (
    <RekaDialogDescription
      {...rest}
      data-slot="dialog-description"
      class={['sd-dialog-description', className]}
    />
  )
}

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

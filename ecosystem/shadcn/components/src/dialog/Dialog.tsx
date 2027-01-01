import type { ClassValue, HTMLAttributes } from '@actview/jsx'
import {
  DialogContent as RekaDialogContent,
  DialogDescription as RekaDialogDescription,
  DialogOverlay as RekaDialogOverlay,
  DialogTitle as RekaDialogTitle,
} from '@actview/reka-ui/dialog'
import type {
  DialogContentProps as RekaDialogContentProps,
  DialogDescriptionProps as RekaDialogDescriptionProps,
  DialogOverlayProps as RekaDialogOverlayProps,
  DialogTitleProps as RekaDialogTitleProps,
} from '@actview/reka-ui/dialog'
import { mergeClass } from '../internal/class'
import { getScopeAttributes } from '../internal/scope'
import './dialog.scoped.css'

export { DialogRoot as Dialog, DialogPortal, DialogTrigger, DialogClose } from '@actview/reka-ui/dialog'
export type {
  DialogRootProps as DialogProps,
  DialogPortalProps,
  DialogTriggerProps,
  DialogCloseProps,
} from '@actview/reka-ui/dialog'

export interface DialogContentProps extends RekaDialogContentProps {
  class?: ClassValue
}

export function DialogContent(props: DialogContentProps) {
  const { class: className, ...rest } = props
  return (
    <RekaDialogContent
      {...rest}
      data-slot="dialog-content"
      class={mergeClass('sd-dialog-content', className)}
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
      class={mergeClass('sd-dialog-overlay', className)}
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
      class={mergeClass('sd-dialog-title', className)}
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
      class={mergeClass('sd-dialog-description', className)}
    />
  )
}

export interface DialogHeaderProps extends HTMLAttributes {
  scopedId?: string
}

export function DialogHeader(props: DialogHeaderProps) {
  const { class: className, children, scopedId, ...rest } = props
  return (
    <div
      {...rest}
      {...getScopeAttributes(scopedId)}
      data-slot="dialog-header"
      class={mergeClass('sd-dialog-header', className)}
    >
      {children}
    </div>
  )
}

export interface DialogFooterProps extends HTMLAttributes {
  scopedId?: string
}

export function DialogFooter(props: DialogFooterProps) {
  const { class: className, children, scopedId, ...rest } = props
  return (
    <div
      {...rest}
      {...getScopeAttributes(scopedId)}
      data-slot="dialog-footer"
      class={mergeClass('sd-dialog-footer', className)}
    >
      {children}
    </div>
  )
}

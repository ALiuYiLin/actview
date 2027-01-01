import { defineComponent } from 'actview'
import { createElement } from '@actview/jsx'
import type { ClassValue, Component, ComponentFunction, HTMLAttributes } from '@actview/jsx'
import { AlertDialogAction as RekaAlertDialogAction, AlertDialogCancel as RekaAlertDialogCancel, AlertDialogContent as RekaAlertDialogContent, AlertDialogDescription as RekaAlertDialogDescription, AlertDialogOverlay as RekaAlertDialogOverlay, AlertDialogPortal as RekaAlertDialogPortal, AlertDialogRoot, AlertDialogTitle as RekaAlertDialogTitle, AlertDialogTrigger as RekaAlertDialogTrigger } from '@actview/reka-ui/alert-dialog'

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
  AlertDialogActionProps,
  AlertDialogCancelProps,
  AlertDialogContentProps,
  AlertDialogDescriptionProps,
  AlertDialogOverlayProps,
  AlertDialogPortalProps,
  AlertDialogRootProps as AlertDialogProps,
  AlertDialogTitleProps,
  AlertDialogTriggerProps,
} from '@actview/reka-ui/alert-dialog'
export const AlertDialog = AlertDialogRoot
export const AlertDialogPortal = RekaAlertDialogPortal
export const AlertDialogTrigger = styled(RekaAlertDialogTrigger, 'alert-dialog-trigger')
export const AlertDialogOverlay = styled(RekaAlertDialogOverlay, 'alert-dialog-overlay')
export const AlertDialogContent = styled(RekaAlertDialogContent, 'alert-dialog-content')
export const AlertDialogTitle = styled(RekaAlertDialogTitle, 'alert-dialog-title')
export const AlertDialogDescription = styled(RekaAlertDialogDescription, 'alert-dialog-description')
export const AlertDialogAction = styled(RekaAlertDialogAction, 'alert-dialog-action')
export const AlertDialogCancel = styled(RekaAlertDialogCancel, 'alert-dialog-cancel')

export function AlertDialogHeader(props: HTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <div {...rest} data-slot="alert-dialog-header" class={['sd-alert-dialog-header', className]}>
      {children}
    </div>
  )
}

export function AlertDialogFooter(props: HTMLAttributes) {
  const { class: className, children, ...rest } = props
  return (
    <div {...rest} data-slot="alert-dialog-footer" class={['sd-alert-dialog-footer', className]}>
      {children}
    </div>
  )
}

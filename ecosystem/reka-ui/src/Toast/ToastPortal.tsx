import { defineComponent, Teleport } from 'actview'

export interface ToastPortalProps {
  /** The target to portal to. Defaults to `body`. */
  to?: string | Element | null
  /** Render the children in place instead of teleporting them. */
  disabled?: boolean
  children?: any
}

export const ToastPortal = defineComponent(function ToastPortal(
  props: ToastPortalProps,
) {
  return () => (
    <Teleport to={props.disabled ? null : (props.to ?? 'body')}>
      {props.children}
    </Teleport>
  )
}, 'ToastPortal')

import { Teleport } from 'actview'

export interface ToastPortalProps {
  /** The target to portal to. Defaults to `body`. */
  to?: string | Element | null
  /** Render the children in place instead of teleporting them. */
  disabled?: boolean
  children?: any
}

export function ToastPortal(props: ToastPortalProps) {
  const { to, disabled, children } = props
  return (
    <Teleport to={disabled ? null : (to ?? 'body')}>
      {children}
    </Teleport>
  )
}

import { Teleport } from 'actview'

export interface DialogPortalProps {
  /** Teleport target. Defaults to `body`; `disabled` renders in place. */
  to?: string | Element | null
  disabled?: boolean
  children?: any
}

export function DialogPortal(props: DialogPortalProps) {
  const { to, disabled, children } = props
  return (
    <Teleport to={disabled ? null : (to ?? 'body')}>
      {children}
    </Teleport>
  )
}

import { Teleport } from 'actview'

export interface PopoverPortalProps {
  to?: string | Element | null
  disabled?: boolean
  children?: any
}

export function PopoverPortal(props: PopoverPortalProps) {
  const { to, disabled, children } = props
  return (
    <Teleport to={disabled ? null : (to ?? 'body')}>
      {children}
    </Teleport>
  )
}

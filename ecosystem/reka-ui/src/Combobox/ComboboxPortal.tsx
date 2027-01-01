import { Teleport } from 'actview'

export interface ComboboxPortalProps {
  to?: string | Element | null
  disabled?: boolean
  children?: any
}

export function ComboboxPortal(props: ComboboxPortalProps) {
  const { to, disabled, children } = props
  return (
    <Teleport to={disabled ? null : (to ?? 'body')}>
      {children}
    </Teleport>
  )
}

import { Teleport } from 'actview'

export interface SelectPortalProps {
  to?: string | Element | null
  disabled?: boolean
  children?: any
}

export function SelectPortal(props: SelectPortalProps) {
  const { to, disabled, children } = props
  return (
    <Teleport to={disabled ? null : (to ?? 'body')}>
      {children}
    </Teleport>
  )
}

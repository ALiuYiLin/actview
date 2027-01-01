import { Teleport } from 'actview'

export interface HoverCardPortalProps {
  to?: string | Element | null
  disabled?: boolean
  children?: any
}

export function HoverCardPortal(props: HoverCardPortalProps) {
  return (
    <Teleport to={props.disabled ? null : (props.to ?? 'body')}>
      {props.children}
    </Teleport>
  )
}

import { Teleport } from 'actview'

export interface TooltipPortalProps {
  to?: string | Element | null
  disabled?: boolean
  children?: any
}

export function TooltipPortal(props: TooltipPortalProps) {
  return (
    <Teleport to={props.disabled ? null : (props.to ?? 'body')}>
      {props.children}
    </Teleport>
  )
}

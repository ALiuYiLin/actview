import { defineComponent, Teleport } from 'actview'

export interface HoverCardPortalProps {
  to?: string | Element | null
  disabled?: boolean
  children?: any
}

export const HoverCardPortal = defineComponent(function HoverCardPortal(
  props: HoverCardPortalProps,
) {
  return () => (
    <Teleport to={props.disabled ? null : (props.to ?? 'body')}>
      {props.children}
    </Teleport>
  )
}, 'HoverCardPortal')

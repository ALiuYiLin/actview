import { defineComponent, Teleport } from 'actview'

export interface PopoverPortalProps {
  to?: string | Element | null
  disabled?: boolean
  children?: any
}

export const PopoverPortal = defineComponent(function PopoverPortal(
  props: PopoverPortalProps,
) {
  return () => (
    <Teleport to={props.disabled ? null : (props.to ?? 'body')}>
      {props.children}
    </Teleport>
  )
}, 'PopoverPortal')

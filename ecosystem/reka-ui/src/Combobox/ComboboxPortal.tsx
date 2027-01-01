import { defineComponent, Teleport } from 'actview'

export interface ComboboxPortalProps {
  to?: string | Element | null
  disabled?: boolean
  children?: any
}

export const ComboboxPortal = defineComponent(function ComboboxPortal(
  props: ComboboxPortalProps,
) {
  return () => (
    <Teleport to={props.disabled ? null : (props.to ?? 'body')}>
      {props.children}
    </Teleport>
  )
}, 'ComboboxPortal')

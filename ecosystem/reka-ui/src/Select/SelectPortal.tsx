import { defineComponent, Teleport } from 'actview'

export interface SelectPortalProps {
  to?: string | Element | null
  disabled?: boolean
  children?: any
}

export const SelectPortal = defineComponent(function SelectPortal(
  props: SelectPortalProps,
) {
  return () => (
    <Teleport to={props.disabled ? null : (props.to ?? 'body')}>
      {props.children}
    </Teleport>
  )
}, 'SelectPortal')

import { defineComponent, Teleport } from 'actview'

export interface DialogPortalProps {
  /** Teleport target. Defaults to `body`; `disabled` renders in place. */
  to?: string | Element | null
  disabled?: boolean
  children?: any
}

export const DialogPortal = defineComponent(function DialogPortal(
  props: DialogPortalProps,
) {
  return () => (
    <Teleport to={props.disabled ? null : (props.to ?? 'body')}>
      {props.children}
    </Teleport>
  )
}, 'DialogPortal')

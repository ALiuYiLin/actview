import { defineComponent, ref } from 'actview'
import { mergeStyle } from '../internal/merge'
import { usePresence } from '../internal/presence'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useDialogContext } from './context'

export interface DialogOverlayProps extends PrimitiveProps {
  /** Keep the overlay mounted when the dialog is closed (consumer controls visibility). */
  forceMount?: boolean
}

export const DialogOverlay = defineComponent(function DialogOverlay(
  props: DialogOverlayProps,
) {
  const context = useDialogContext('DialogOverlay')
  const elementRef = ref<Element | null>(null)
  const presence = usePresence(
    () => context.modal.value && context.open.value,
    elementRef,
  )

  return () => {
    if (!context.modal.value) return null
    const shouldRender =
      props.forceMount ||
      !context.unmountOnHide.value ||
      presence.mounted.value
    if (!shouldRender) return null

    const visible =
      props.forceMount ||
      context.open.value ||
      presence.leaving.value
    const style = mergeStyle(
      props.style,
      context.open.value || presence.leaving.value
        ? { pointerEvents: 'auto' }
        : undefined,
    )
    const {
      as = 'div',
      asChild = false,
      forceMount: _forceMount,
      children,
      ...rest
    } = props

    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        elementRef={elementRef}
        style={style}
        data-state={context.open.value ? 'open' : 'closed'}
        aria-hidden={visible ? undefined : true}
        hidden={!visible}
      >
        {children}
      </Primitive>
    )
  }
}, 'DialogOverlay')

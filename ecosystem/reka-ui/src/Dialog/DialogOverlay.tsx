import { computed, ref } from 'actview'
import { mergeStyle } from '../internal/merge'
import { usePresence } from '../internal/presence'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useDialogContext } from './context'

export interface DialogOverlayProps extends PrimitiveProps {
  /** Keep the overlay mounted when the dialog is closed (consumer controls visibility). */
  forceMount?: boolean
}

export function DialogOverlay(props: DialogOverlayProps) {
  const {
    as = 'div',
    asChild = false,
    forceMount: _forceMount,
    children,
    ...rest
  } = props
  const context = useDialogContext('DialogOverlay')
  const elementRef = ref<Element | null>(null)
  const presence = usePresence(
    () => context.modal.value && context.open.value,
    elementRef,
  )
  const shouldRender = computed(
    () =>
      context.modal.value &&
      (props.forceMount ||
        !context.unmountOnHide.value ||
        presence.mounted.value),
  )
  const visible = computed(
    () =>
      !!props.forceMount ||
      context.open.value ||
      presence.leaving.value,
  )
  const style = computed(() =>
    mergeStyle(
      props.style,
      context.open.value || presence.leaving.value
        ? { pointerEvents: 'auto' }
        : undefined,
    ),
  )

  return (
    <>
      {shouldRender.value ? (
        <Primitive
          {...rest}
          as={as}
          asChild={asChild}
          elementRef={elementRef}
          style={style.value}
          data-state={context.open.value ? 'open' : 'closed'}
          aria-hidden={visible.value ? undefined : true}
          hidden={!visible.value}
        >
          {children}
        </Primitive>
      ) : null}
    </>
  )
}

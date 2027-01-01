import { computed, defineComponent } from 'actview'
import { mergeEventHandlers } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useToastRootContext } from './context'

export interface ToastActionProps extends PrimitiveProps {
  /**
   * A short description for an alternate way to carry out the action. For screen reader users
   * who will not be able to navigate to the button easily/quickly.
   *
   * A rendered action requires `altText`, unless the toast passed to `ToastRoot` has `actionProps.altText`.
   * @example <ToastAction altText="Goto account settings to upgrade">Upgrade</ToastAction>
   * @example <ToastAction altText="Undo (Alt+U)">Undo</ToastAction>
   */
  altText?: string
  /**
   * Whether the action should close the toast when clicked.
   *
   * @defaultValue true
   */
  closeOnClick?: boolean
}

export const ToastAction = defineComponent(function ToastAction(
  props: ToastActionProps,
) {
  const rootContext = useToastRootContext('ToastAction', true)!
  const actionProps = () => rootContext.toast.value?.actionProps
  // A managed toast without `actionProps` renders no action, unless children are given.
  const hasChildren = props.children !== undefined && props.children !== null
  const isRendered = computed(() => Boolean(hasChildren || !rootContext.toast.value || actionProps()))
  const resolvedAltText = computed(() => props.altText ?? actionProps()?.altText)

  if (isRendered.value && !resolvedAltText.value)
    throw new Error('Missing prop `altText` expected on `ToastAction`')

  function handleClick(event: MouseEvent) {
    const currentAction = actionProps()
    currentAction?.onClick?.(event)
    if (currentAction?.closeOnClick ?? props.closeOnClick ?? true)
      // Pass the event on, like `ToastClose`: a keyboard click hands focus to the viewport.
      rootContext.onClose(event)
  }

  return () => {
    if (!isRendered.value) return null
    const altText = resolvedAltText.value
    if (!altText) return null
    const {
      as = 'button',
      asChild = false,
      altText: _altText,
      closeOnClick: _closeOnClick,
      onClick,
      children,
      ...rest
    } = props
    const currentAction = actionProps()

    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        type={as === 'button' ? 'button' : undefined}
        data-reka-toast-announce-exclude=""
        data-reka-toast-announce-alt={altText}
        onClick={mergeEventHandlers(onClick, handleClick)}
      >
        {children ?? currentAction?.label}
      </Primitive>
    )
  }
}, 'ToastAction')

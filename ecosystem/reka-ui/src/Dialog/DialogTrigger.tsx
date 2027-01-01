import { defineComponent } from 'actview'
import { mergeEventHandlers } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useDialogContext } from './context'

export interface DialogTriggerProps extends PrimitiveProps {
  disabled?: boolean
}

export const DialogTrigger = defineComponent(function DialogTrigger(
  props: DialogTriggerProps,
) {
  const context = useDialogContext('DialogTrigger')
  const setTrigger = (element: any): void => {
    context.triggerElement.value = element as HTMLElement | null
  }
  const handleOpen = (event: MouseEvent): void => {
    if (props.disabled) return
    if (!context.open.value) {
      context.closeReason.value = 'trigger'
    }
    context.setOpen(!context.open.value, 'trigger')
    void event
  }

  return () => {
    const {
      as = 'button',
      asChild = false,
      disabled,
      children,
      onClick,
      ...rest
    } = props
    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        elementRef={setTrigger}
        disabled={disabled || undefined}
        aria-haspopup="dialog"
        aria-expanded={context.open.value}
        aria-controls={context.open.value ? context.contentId.value : undefined}
        data-state={context.open.value ? 'open' : 'closed'}
        onClick={mergeEventHandlers(handleOpen, onClick)}
      >
        {children}
      </Primitive>
    )
  }
}, 'DialogTrigger')

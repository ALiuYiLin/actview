import {
  computed,
  onBeforeUnmount,
  ref,
  watch,
} from 'actview'
import { mergeEventHandlers } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useComboboxRootContext } from './context'

export interface ComboboxTriggerProps extends PrimitiveProps {
  disabled?: boolean
}

export function ComboboxTrigger(props: ComboboxTriggerProps) {
  const {
    as = 'button',
    asChild = false,
    disabled: disabledProp,
    children,
    onClick,
    onKeyDown,
    ...rest
  } = props
  const root = useComboboxRootContext('ComboboxTrigger')
  const elementRef = ref<HTMLElement | null>(null)
  const disabled = computed(
    () => disabledProp === true || root.disabled.value,
  )
  watch(
    elementRef,
    (element) => {
      root.onTriggerElementChange(element)
    },
    { immediate: true, flush: 'sync' },
  )
  onBeforeUnmount(() => {
    if (root.triggerElement.value === elementRef.value) {
      root.onTriggerElementChange(null)
    }
  })
  const handleClick = (event: MouseEvent): void => {
    if (event.defaultPrevented || disabled.value) return
    root.onOpenChange(!root.open.value)
  }
  const handleKeyDown = (event: KeyboardEvent): void => {
    if (
      !root.open.value ||
      root.focusInputOnOpen.value ||
      !root.inputElement.value
    ) {
      return
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    root.inputElement.value.focus()
  }

  return (
    <Primitive
      {...rest}
      as={as}
      asChild={asChild}
      elementRef={elementRef}
      type={as === 'button' ? 'button' : undefined}
      tabIndex={-1}
      aria-label="Toggle options"
      aria-haspopup="listbox"
      aria-expanded={root.open.value}
      aria-controls={
        root.open.value ? root.contentId.value : undefined
      }
      data-state={root.open.value ? 'open' : 'closed'}
      disabled={disabled.value ? true : undefined}
      data-disabled={disabled.value ? '' : undefined}
      aria-disabled={disabled.value || undefined}
      onClick={mergeEventHandlers(onClick, handleClick)}
      onKeyDown={mergeEventHandlers(onKeyDown, handleKeyDown)}
    >
      {children}
    </Primitive>
  )
}

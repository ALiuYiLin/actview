import { computed, defineComponent, ref } from 'actview'
import type { VNodeChildren } from '@actview/jsx'
import { HiddenInput } from '../internal/hiddenInput'
import { mergeEventHandlers } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useControllableState } from '../internal/state'

export type ToggleState = 'on' | 'off'

export interface ToggleScope {
  modelValue: boolean
  state: ToggleState
  pressed: boolean
  disabled: boolean
}

export interface ToggleProps extends PrimitiveProps {
  /** Controlled pressed state. `undefined` keeps the toggle uncontrolled. */
  modelValue?: boolean | null
  /** Initial state for an uncontrolled toggle. */
  defaultValue?: boolean
  disabled?: boolean
  /** Name used by the visually hidden form input while pressed. */
  name?: string
  required?: boolean
  onUpdateModelValue?: (value: boolean) => void
  children?: VNodeChildren | ((scope: ToggleScope) => any)
}

export const Toggle = defineComponent(function Toggle(props: ToggleProps) {
  const model = useControllableState<boolean>({
    value: () =>
      props.modelValue === undefined
        ? undefined
        : (props.modelValue ?? false),
    defaultValue: props.defaultValue ?? false,
    onChange: (value) => props.onUpdateModelValue?.(value),
  })
  const disabled = computed(() => props.disabled === true)
  const state = computed<ToggleState>(() => (model.value ? 'on' : 'off'))
  const elementRef = ref<HTMLElement | null>(null)

  const togglePressed = (): void => {
    if (disabled.value) return
    model.value = !model.value
  }
  const handleClick = (event: MouseEvent): void => {
    if (event.defaultPrevented) return
    togglePressed()
  }
  const handleKeyDown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented) return
    if (event.key !== 'Enter' && event.key !== ' ') return
    const target = event.target as HTMLElement | null
    if (target?.tagName === 'BUTTON' || target?.tagName === 'INPUT') return
    event.preventDefault()
    togglePressed()
  }

  return () => {
    const {
      as = 'button',
      asChild = false,
      modelValue: _modelValue,
      defaultValue: _defaultValue,
      disabled: _disabled,
      name,
      required,
      onUpdateModelValue: _onUpdateModelValue,
      children,
      onClick,
      onKeyDown,
      ...rest
    } = props
    const rendered =
      typeof children === 'function'
        ? children({
            modelValue: model.value,
            state: state.value,
            pressed: model.value,
            disabled: disabled.value,
          })
        : children
    const root = (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        elementRef={elementRef}
        aria-pressed={model.value}
        data-state={state.value}
        data-disabled={disabled.value ? '' : undefined}
        disabled={disabled.value ? true : undefined}
        onClick={mergeEventHandlers(onClick, handleClick)}
        onKeyDown={mergeEventHandlers(onKeyDown, handleKeyDown)}
      >
        {rendered}
      </Primitive>
    )
    if (!name) return root
    return (
      <>
        {root}
        <HiddenInput
          name={name}
          value={String(model.value)}
          checked={model.value}
          disabled={disabled.value}
          required={required === true}
        />
      </>
    )
  }
}, 'Toggle')

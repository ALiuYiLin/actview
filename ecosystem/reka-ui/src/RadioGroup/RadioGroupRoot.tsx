import {
  computed,
  defineComponent,
} from 'actview'
import { createElement } from '@actview/jsx'
import type { VNodeChildren } from '@actview/jsx'
import { HiddenInput } from '../internal/hiddenInput'
import { getFormInputDescriptors } from '../internal/form'
import { RovingFocusGroup } from '../internal/rovingFocus'
import { useControllableState } from '../internal/state'
import { RadioGroupContext } from './context'
import type {
  RadioGroupContextValue,
  RadioOrientation,
} from './context'

export interface RadioGroupRootScope {
  modelValue: any
}

export interface RadioGroupRootProps {
  modelValue?: any
  defaultValue?: any
  onUpdateModelValue?: (value: any) => void
  disabled?: boolean
  required?: boolean
  name?: string
  orientation?: RadioOrientation
  dir?: 'ltr' | 'rtl'
  loop?: boolean
  as?: string
  asChild?: boolean
  children?: VNodeChildren | ((scope: RadioGroupRootScope) => any)
  [key: string]: any
}

export const RadioGroupRoot = defineComponent(function RadioGroupRoot(
  props: RadioGroupRootProps,
) {
  const modelValue = useControllableState<any>({
    value: () => props.modelValue,
    defaultValue: props.defaultValue,
    onChange: (value) => props.onUpdateModelValue?.(value),
  })
  const disabled = computed(() => props.disabled === true)
  const required = computed(() => props.required === true)
  const orientation = computed<RadioOrientation | undefined>(() =>
    props.orientation === 'horizontal' || props.orientation === 'vertical'
      ? props.orientation
      : undefined,
  )
  const loop = computed(() => props.loop !== false)
  const context: RadioGroupContextValue = {
    modelValue,
    changeValue: (value) => {
      if (disabled.value) return
      modelValue.value = value
    },
    disabled,
    required,
    orientation,
    loop,
    name: props.name,
  }

  return () => {
    const {
      as = 'div',
      asChild = false,
      modelValue: _modelValue,
      defaultValue: _defaultValue,
      onUpdateModelValue: _onUpdateModelValue,
      disabled: _disabled,
      required: _required,
      name,
      orientation: _orientation,
      dir,
      loop: _loop,
      children,
      ...rest
    } = props
    const content =
      typeof children === 'function'
        ? children({ modelValue: modelValue.value })
        : children
    const groupChildren: any[] = [content]
    if (name) {
      const inputs = getFormInputDescriptors(name, modelValue.value)
      if (inputs.length === 0 && required.value) {
        groupChildren.push(
          <HiddenInput
            type="text"
            name={name}
            value=""
            disabled={disabled.value}
            required
          />,
        )
      }
      for (const input of inputs) {
        groupChildren.push(
          <HiddenInput
            type="text"
            name={input.name}
            value={input.value}
            disabled={disabled.value}
            required={required.value}
          />,
        )
      }
    }
    const group = (
      <RovingFocusGroup
        {...rest}
        as={as}
        asChild={asChild}
        role="radiogroup"
        aria-orientation={orientation.value}
        aria-disabled={disabled.value ? true : undefined}
        aria-required={required.value ? true : undefined}
        data-disabled={disabled.value ? '' : undefined}
        dir={dir}
        orientation={orientation.value}
        loop={loop.value}
        noActiveItem={() => modelValue.value == null}
      >
        {groupChildren}
      </RovingFocusGroup>
    )
    return createElement(RadioGroupContext.Provider, {
      value: context,
      children: group,
    })
  }
}, 'RadioGroupRoot')

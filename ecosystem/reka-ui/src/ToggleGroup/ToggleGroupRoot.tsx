import { computed } from 'actview'
import type { VNodeChildren } from '@actview/jsx'
import { HiddenInput } from '../internal/hiddenInput'
import { getFormInputDescriptors } from '../internal/form'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { RovingFocusGroup } from '../internal/rovingFocus'
import { useSingleOrMultiple } from '../internal/singleOrMultiple'
import type { SingleOrMultipleType } from '../internal/singleOrMultiple'
import { ToggleGroupContext } from './context'
import type { ToggleGroupContextValue } from './context'

export interface ToggleGroupRootScope {
  modelValue: any
}

export interface ToggleGroupRootProps extends PrimitiveProps {
  type?: SingleOrMultipleType
  modelValue?: any
  defaultValue?: any
  onUpdateModelValue?: (value: any) => void
  rovingFocus?: boolean
  disabled?: boolean
  orientation?: 'horizontal' | 'vertical'
  dir?: 'ltr' | 'rtl'
  loop?: boolean
  name?: string
  required?: boolean
  children?: VNodeChildren | ((scope: ToggleGroupRootScope) => any)
}

export function ToggleGroupRoot(props: ToggleGroupRootProps) {
  const {
    as = 'div',
    asChild = false,
    type: _type,
    modelValue: _modelValue,
    defaultValue: _defaultValue,
    onUpdateModelValue: _onUpdateModelValue,
    rovingFocus: _rovingFocus,
    disabled: _disabled,
    orientation: _orientation,
    dir: _dir,
    loop: _loop,
    name,
    required,
    children,
    ...rest
  } = props

  const state = useSingleOrMultiple({
    type: () => props.type,
    modelValue: () => props.modelValue,
    defaultValue: () => props.defaultValue,
    onChange: (value) => props.onUpdateModelValue?.(value),
  })
  const disabled = computed(() => props.disabled === true)
  const rovingFocus = computed(() => props.rovingFocus !== false)
  const orientation = computed<'horizontal' | 'vertical' | undefined>(() =>
    props.orientation === 'horizontal' || props.orientation === 'vertical'
      ? props.orientation
      : undefined,
  )
  const dir = computed<'ltr' | 'rtl'>(() => props.dir ?? 'ltr')
  const loop = computed(() => props.loop !== false)
  const context: ToggleGroupContextValue = {
    modelValue: state.modelValue,
    isSingle: state.isSingle,
    changeValue: (value) => {
      if (disabled.value) return
      state.changeModelValue(value)
    },
    disabled,
    rovingFocus,
    orientation,
    dir,
    loop,
  }

  const content = computed(() =>
    typeof children === 'function'
      ? children({ modelValue: state.modelValue.value })
      : children,
  )
  const groupChildren = computed<any[]>(() => {
    const result: any[] = [content.value]
    if (name) {
      const inputs = getFormInputDescriptors(name, state.modelValue.value)
      if (inputs.length === 0 && required === true) {
        result.push(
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
        result.push(
          <HiddenInput
            type="text"
            name={input.name}
            value={input.value}
            disabled={disabled.value}
            required={required === true}
          />,
        )
      }
    }
    return result
  })

  return (
    <ToggleGroupContext.Provider value={context}>
      {rovingFocus.value ? (
        <RovingFocusGroup
          {...rest}
          as={as}
          asChild={asChild}
          dir={dir.value}
          role="group"
          orientation={orientation.value}
          loop={loop.value}
          noActiveItem={() => {
            const value = state.modelValue.value
            return (
              value == null ||
              (Array.isArray(value) && value.length === 0)
            )
          }}
        >
          {groupChildren.value}
        </RovingFocusGroup>
      ) : (
        <Primitive
          {...rest}
          as={as}
          asChild={asChild}
          dir={dir.value}
          role="group"
        >
          {groupChildren.value}
        </Primitive>
      )}
    </ToggleGroupContext.Provider>
  )
}

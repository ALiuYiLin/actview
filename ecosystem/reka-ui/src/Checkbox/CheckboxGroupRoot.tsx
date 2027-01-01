import {
  computed,
  ref,
} from 'actview'
import type { VNodeChildren } from '@actview/jsx'
import { HiddenInput } from '../internal/hiddenInput'
import { getFormInputDescriptors } from '../internal/form'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { RovingFocusGroup } from '../internal/rovingFocus'
import { useControllableState } from '../internal/state'
import { CheckboxGroupContext } from './groupContext'
import type {
  CheckboxGroupContextValue,
  CheckboxGroupItemRecord,
} from './groupContext'

export interface CheckboxGroupRootScope {
  modelValue: any[]
}

export interface CheckboxGroupRootProps extends PrimitiveProps {
  modelValue?: any[]
  defaultValue?: any[]
  onUpdateModelValue?: (value: any[]) => void
  disabled?: boolean
  required?: boolean
  name?: string
  rovingFocus?: boolean
  orientation?: 'horizontal' | 'vertical'
  dir?: 'ltr' | 'rtl'
  loop?: boolean
  max?: number | null
  allValues?: any[]
  children?: VNodeChildren | ((scope: CheckboxGroupRootScope) => any)
}

export function CheckboxGroupRoot(props: CheckboxGroupRootProps) {
  const {
    as = 'div',
    asChild = false,
    modelValue: _modelValue,
    defaultValue: _defaultValue,
    onUpdateModelValue: _onUpdateModelValue,
    disabled: _disabled,
    required: _required,
    name,
    rovingFocus: _rovingFocus,
    orientation: _orientation,
    dir: _dir,
    loop: _loop,
    max: _max,
    allValues: _allValues,
    children,
    ...rest
  } = props
  const modelValue = useControllableState<any[]>({
    value: () => props.modelValue,
    defaultValue: props.defaultValue ?? [],
    onChange: (value) => props.onUpdateModelValue?.(value),
  })
  const disabled = computed(() => props.disabled === true)
  const required = computed(() => props.required === true)
  const rovingFocus = computed(() => props.rovingFocus !== false)
  const orientation = computed<'horizontal' | 'vertical' | undefined>(() =>
    props.orientation === 'horizontal' || props.orientation === 'vertical'
      ? props.orientation
      : undefined,
  )
  const dir = computed<'ltr' | 'rtl'>(() => props.dir ?? 'ltr')
  const loop = computed(() => props.loop === true)
  const max = computed<number | null>(() => props.max ?? null)
  const allValues = computed(() => props.allValues)
  const items = ref<CheckboxGroupItemRecord[]>([])
  const context: CheckboxGroupContextValue = {
    modelValue,
    disabled,
    required,
    rovingFocus,
    orientation,
    dir,
    loop,
    max,
    allValues,
    items,
    changeArray: (value) => {
      if (disabled.value) return
      modelValue.value = value
    },
    registerItem: (item) => {
      items.value = [...items.value, item]
    },
    unregisterItem: (item) => {
      items.value = items.value.filter((current) => current !== item)
    },
  }

  const hiddenInputs = computed(() => {
    const result: Array<{
      name: string
      value: any
      required?: boolean
    }> = []
    const emptyRequired = required.value && modelValue.value.length === 0
    if (name || emptyRequired) {
      if (name) {
        for (const input of getFormInputDescriptors(
          name,
          modelValue.value,
        )) {
          result.push({ name: input.name, value: input.value })
        }
      }
      if (emptyRequired) {
        result.push({ name: name ?? '', value: '', required: true })
      }
    }
    return result
  })

  return (
    <CheckboxGroupContext.Provider value={context}>
      {rovingFocus.value ? (
        <RovingFocusGroup
          {...rest}
          as={as}
          asChild={asChild}
          dir={dir.value}
          orientation={orientation.value}
          loop={loop.value}
          noActiveItem={() => true}
        >
          {typeof children === 'function'
            ? children({ modelValue: modelValue.value })
            : children}
          {hiddenInputs.value.map((input, index) => (
            <HiddenInput
              key={index}
              type="text"
              name={input.name}
              value={input.value}
              required={input.required}
              disabled={disabled.value}
            />
          ))}
        </RovingFocusGroup>
      ) : (
        <Primitive {...rest} as={as} asChild={asChild} dir={dir.value}>
          {typeof children === 'function'
            ? children({ modelValue: modelValue.value })
            : children}
          {hiddenInputs.value.map((input, index) => (
            <HiddenInput
              key={index}
              type="text"
              name={input.name}
              value={input.value}
              required={input.required}
              disabled={disabled.value}
            />
          ))}
        </Primitive>
      )}
    </CheckboxGroupContext.Provider>
  )
}

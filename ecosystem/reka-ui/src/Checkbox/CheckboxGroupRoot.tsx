import {
  computed,
  defineComponent,
  ref,
} from 'actview'
import { createElement } from '@actview/jsx'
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

export const CheckboxGroupRoot = defineComponent(function CheckboxGroupRoot(
  props: CheckboxGroupRootProps,
) {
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
      rovingFocus: _rovingFocus,
      orientation: _orientation,
      dir: _dir,
      loop: _loop,
      max: _max,
      allValues: _allValues,
      children,
      ...rest
    } = props
    const content =
      typeof children === 'function'
        ? children({ modelValue: modelValue.value })
        : children
    const groupChildren: any[] = [content]
    const emptyRequired =
      required.value && modelValue.value.length === 0
    if (name || emptyRequired) {
      const inputs = name
        ? getFormInputDescriptors(name, modelValue.value)
        : []
      for (const input of inputs) {
        groupChildren.push(
          <HiddenInput
            type="text"
            name={input.name}
            value={input.value}
            disabled={disabled.value}
          />,
        )
      }
      if (emptyRequired) {
        groupChildren.push(
          <HiddenInput
            type="text"
            name={name ?? ''}
            value=""
            required={true}
            disabled={disabled.value}
          />,
        )
      }
    }
    const baseProps = {
      ...rest,
      as,
      asChild,
      dir: dir.value,
      children: groupChildren,
    }
    const root = rovingFocus.value
      ? createElement(RovingFocusGroup, {
          ...baseProps,
          orientation: orientation.value,
          dir: dir.value,
          loop: loop.value,
          noActiveItem: () => true,
        })
      : createElement(Primitive, baseProps)
    return createElement(CheckboxGroupContext.Provider, {
      value: context,
      children: root,
    })
  }
}, 'CheckboxGroupRoot')

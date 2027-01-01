import {
  computed,
  defineComponent,
  watch,
} from 'actview'
import { createElement } from '@actview/jsx'
import type { VNodeChildren } from '@actview/jsx'
import { ComboboxRoot } from '../Combobox/ComboboxRoot'
import type { ComboboxRootScope } from '../Combobox/ComboboxRoot'
import { useControllableState } from '../internal/state'
import { AutocompleteRootContext } from './context'
import type { AutocompleteRootContextValue } from './context'

export interface AutocompleteRootScope {
  open: boolean
  modelValue: string
}

export interface AutocompleteRootProps {
  modelValue?: string
  defaultValue?: string
  open?: boolean
  defaultOpen?: boolean
  disabled?: boolean
  dir?: 'ltr' | 'rtl'
  name?: string
  required?: boolean
  resetSearchTermOnBlur?: boolean
  openOnFocus?: boolean
  openOnClick?: boolean
  ignoreFilter?: boolean
  highlightOnHover?: boolean
  loop?: boolean
  as?: string
  asChild?: boolean
  id?: string
  class?: any
  style?: any
  onUpdateModelValue?: (value: string) => void
  onOpenChange?: (open: boolean) => void
  onHighlight?: (payload: any) => void
  children?: VNodeChildren | ((scope: AutocompleteRootScope) => any)
  [key: string]: any
}

export const AutocompleteRoot = defineComponent(function AutocompleteRoot(
  props: AutocompleteRootProps,
) {
  const modelValue = useControllableState<string>({
    value: () => props.modelValue,
    defaultValue: props.defaultValue ?? '',
    onChange: (value) => props.onUpdateModelValue?.(value),
  })
  const contextModelValue = computed<string>({
    get: () => modelValue.value ?? '',
    set: (value: any) => {
      if (value === null || value === undefined) modelValue.value = ''
      else modelValue.value = String(value)
    },
  }) as any

  // Keep the autocomplete value in sync if the parent controls it.
  watch(
    () => props.modelValue,
    (value) => {
      if (value !== undefined && value !== modelValue.value) {
        modelValue.value = value
      }
    },
  )

  const context: AutocompleteRootContextValue = { modelValue }

  return () => {
    const {
      modelValue: _modelValue,
      defaultValue: _defaultValue,
      open,
      defaultOpen,
      disabled,
      dir,
      name,
      required,
      resetSearchTermOnBlur,
      openOnFocus,
      openOnClick,
      ignoreFilter,
      highlightOnHover,
      loop,
      onUpdateModelValue: _onUpdateModelValue,
      onOpenChange,
      onHighlight,
      children,
      ...rest
    } = props
    const renderedChildren =
      typeof children === 'function'
        ? (scope: ComboboxRootScope) =>
            children({
              open: scope.open,
              modelValue: modelValue.value,
            })
        : children
    return createElement(AutocompleteRootContext.Provider, {
      value: context,
      children: (
        <ComboboxRoot
          {...rest}
          open={open}
          defaultOpen={defaultOpen}
          disabled={disabled}
          dir={dir}
          name={name}
          required={required}
          resetSearchTermOnBlur={resetSearchTermOnBlur === true}
          resetSearchTermOnSelect={false}
          openOnFocus={openOnFocus}
          openOnClick={openOnClick}
          ignoreFilter={ignoreFilter}
          highlightOnHover={highlightOnHover !== false}
          loop={loop}
          resetModelValueOnClear
          modelValue={contextModelValue.value}
          onUpdateModelValue={(value: any) => {
            contextModelValue.value = value
          }}
          onOpenChange={onOpenChange}
          onHighlight={onHighlight}
        >
          {renderedChildren}
        </ComboboxRoot>
      ),
    })
  }
}, 'AutocompleteRoot')

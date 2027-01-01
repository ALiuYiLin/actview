import {
  computed,
  nextTick,
  onBeforeUnmount,
  watch,
} from 'actview'
import type { VNodeChildren } from '@actview/jsx'
import type { PrimitiveProps } from '../internal/primitive'
import { useControllableState } from '../internal/state'
import { useComboboxRootContext } from '../Combobox/context'
import { ComboboxInput } from '../Combobox/ComboboxInput'
import { useListboxRootContext } from '../Listbox/context'
import { useAutocompleteRootContext } from './context'

export interface AutocompleteInputScope {
  modelValue: string
}

export interface AutocompleteInputProps extends PrimitiveProps {
  modelValue?: string
  autoFocus?: boolean
  disabled?: boolean
  onUpdateModelValue?: (value: string) => void
  children?: VNodeChildren | ((scope: AutocompleteInputScope) => any)
}

export function AutocompleteInput(props: AutocompleteInputProps) {
  const {
    modelValue,
    onUpdateModelValue,
    children,
    ...rest
  } = props
  const root = useComboboxRootContext('AutocompleteInput')
  const auto = useAutocompleteRootContext('AutocompleteInput')
  const listbox = useListboxRootContext('AutocompleteInput')
  const inputText = useControllableState<string>({
    value: () => modelValue,
    defaultValue: modelValue ?? auto.modelValue.value ?? '',
    onChange: (value) => onUpdateModelValue?.(value),
  })
  const disabled = computed(
    () => props.disabled === true || root.disabled.value,
  )

  const handleUpdateModelValue = (value: string): void => {
    inputText.value = value
    auto.modelValue.value = value
  }

  watch(
    auto.modelValue,
    (value) => {
      const text = value ?? ''
      if (inputText.value !== text) inputText.value = text
    },
    { flush: 'sync' },
  )

  // Autocomplete filters by the current input text when it opens.
  watch(
    root.open,
    (isOpen) => {
      if (!isOpen) return
      root.filterSearch.value = auto.modelValue.value || ''
      nextTick(() => {
        if (root.open.value) listbox.highlightSelected()
      })
    },
    { flush: 'post' },
  )

  const unsubscribe = root.onResetSearchTerm(() => {
    const value = auto.modelValue.value ?? ''
    if (inputText.value !== value) inputText.value = value
  })
  onBeforeUnmount(unsubscribe)

  return (
    <ComboboxInput
      {...rest}
      disabled={disabled.value}
      modelValue={inputText.value}
      onUpdateModelValue={handleUpdateModelValue}
    >
      {typeof children === 'function'
        ? children({ modelValue: inputText.value })
        : children}
    </ComboboxInput>
  )
}

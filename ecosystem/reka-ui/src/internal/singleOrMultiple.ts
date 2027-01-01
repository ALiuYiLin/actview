import { computed } from 'actview'
import { isEqualValue } from './equality'
import { useControllableState } from './state'

export type SingleOrMultipleType = 'single' | 'multiple'

export interface SingleOrMultipleOptions {
  type?: () => SingleOrMultipleType | undefined
  modelValue: () => any
  defaultValue: () => any
  onChange?: (value: any) => void
}

/**
 * Shared single/multiple value state for Accordion and ToggleGroup. The mode is
 * inferred from the explicit `type`, then from whether the supplied value is an
 * array. Single mode can be cleared; multiple mode toggles an array member.
 */
export function useSingleOrMultiple(options: SingleOrMultipleOptions) {
  const mode = computed<SingleOrMultipleType>(() => {
    if (options.type?.()) return options.type()!
    if (options.modelValue() !== undefined) {
      return Array.isArray(options.modelValue()) ? 'multiple' : 'single'
    }
    if (options.defaultValue() !== undefined) {
      return Array.isArray(options.defaultValue()) ? 'multiple' : 'single'
    }
    return 'single'
  })
  const initialDefault =
    options.defaultValue() !== undefined
      ? options.defaultValue()
      : mode.value === 'multiple'
        ? []
        : undefined
  const modelValue = useControllableState<any>({
    value: options.modelValue,
    defaultValue: initialDefault,
    onChange: options.onChange,
  })
  const isSingle = computed(() => mode.value === 'single')

  function changeModelValue(value: any): void {
    if (isSingle.value) {
      modelValue.value = isEqualValue(value, modelValue.value)
        ? undefined
        : value
      return
    }
    const current = Array.isArray(modelValue.value)
      ? [...modelValue.value]
      : modelValue.value == null
        ? []
        : [modelValue.value]
    const index = current.findIndex((item) => isEqualValue(item, value))
    if (index >= 0) current.splice(index, 1)
    else current.push(value)
    modelValue.value = current
  }

  return { modelValue, changeModelValue, isSingle }
}

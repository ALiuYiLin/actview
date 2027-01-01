import {
  computed,
  onBeforeUnmount,
  ref,
  watch,
} from 'actview'
import { VISUALLY_HIDDEN_STYLE } from '../internal/visuallyHidden'
import { shouldShowPlaceholder, valueComparator } from './utils'
import { useSelectRootContext } from './context'

export interface BubbleSelectProps {
  name: string
  autocomplete?: string
  disabled?: boolean
  multiple?: boolean
  required?: boolean
  nullableValue?: string
}

/**
 * A visually hidden native select twin used for form submission and autofill.
 * Its options mirror the registered SelectItem descriptors.
 */
export function BubbleSelect(props: BubbleSelectProps) {
  const {
    name,
    autocomplete,
    disabled,
    multiple,
    required,
    nullableValue,
  } = props
  const root = useSelectRootContext('BubbleSelect')
  const selectElement = ref<HTMLSelectElement | null>(null)
  let lastValue: unknown = root.modelValue.value

  watch(
    root.modelValue,
    (value) => {
      if (Object.is(value, lastValue)) return
      lastValue = value
      const element = selectElement.value
      if (!element) return
      element.dispatchEvent(new Event('change', { bubbles: true }))
    },
    { flush: 'post' },
  )

  const handleInput = (event: Event): void => {
    const target = event.target as HTMLSelectElement | null
    if (!target) return
    root.onValueChange(target.value)
  }

  const selectValue = computed(() => {
    const value = root.modelValue.value
    if (multiple) {
      if (Array.isArray(value)) return value.map((entry) => String(entry))
      return value == null ? [] : [String(value)]
    }
    if (shouldShowPlaceholder(value)) {
      return nullableValue ?? ''
    }
    return String(value)
  })

  const optionList = computed(() =>
    {
      // Reading the text version keeps labels fresh after item text mounts.
      root.textVersion.value
      return root.options.value.map((option) => ({
      value: String(option.value),
      disabled: option.disabled(),
      selected: valueComparator(
        root.modelValue.value,
        option.value,
        root.by,
      ),
      text: option.textContent(),
    }))
    },
  )

  onBeforeUnmount(() => {
    selectElement.value = null
  })

  const showNullable = computed(
    () => !multiple && shouldShowPlaceholder(root.modelValue.value),
  )

  return (
    <span
      aria-hidden="true"
      data-hidden=""
      style={VISUALLY_HIDDEN_STYLE}
    >
      <select
        ref={selectElement}
        name={name}
        autoComplete={autocomplete}
        disabled={disabled === true ? true : undefined}
        required={required === true ? true : undefined}
        multiple={multiple === true ? true : undefined}
        aria-hidden="true"
        aria-label={name}
        tabIndex={-1}
        value={selectValue.value}
        onInput={handleInput}
      >
        {showNullable.value ? (
          <option
            value={nullableValue ?? ''}
            selected
          />
        ) : null}
        {optionList.value.map((option) => (
          <option
            value={option.value}
            disabled={option.disabled || undefined}
            selected={
              multiple ? option.selected || undefined : undefined
            }
          >
            {option.text}
          </option>
        ))}
      </select>
    </span>
  )
}

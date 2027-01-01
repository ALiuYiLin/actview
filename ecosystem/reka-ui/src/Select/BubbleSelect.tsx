import {
  computed,
  defineComponent,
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
export const BubbleSelect = defineComponent(function BubbleSelect(
  props: BubbleSelectProps,
) {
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
    if (props.multiple) {
      if (Array.isArray(value)) return value.map((entry) => String(entry))
      return value == null ? [] : [String(value)]
    }
    if (shouldShowPlaceholder(value)) {
      return props.nullableValue ?? ''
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

  return () => {
    const showNullable =
      !props.multiple && shouldShowPlaceholder(root.modelValue.value)
    const options: any[] = []
    if (showNullable) {
      options.push(
        <option
          value={props.nullableValue ?? ''}
          selected
        />,
      )
    }
    for (const option of optionList.value) {
      options.push(
        <option
          value={option.value}
          disabled={option.disabled || undefined}
          selected={
            props.multiple ? option.selected || undefined : undefined
          }
        >
          {option.text}
        </option>,
      )
    }
    return (
      <span
        aria-hidden="true"
        data-hidden=""
        style={VISUALLY_HIDDEN_STYLE}
      >
        <select
          ref={selectElement}
          name={props.name}
          autoComplete={props.autocomplete}
          disabled={props.disabled === true ? true : undefined}
          required={props.required === true ? true : undefined}
          multiple={props.multiple === true ? true : undefined}
          aria-hidden="true"
          aria-label={props.name}
          tabIndex={-1}
          value={selectValue.value}
          onInput={handleInput}
        >
          {options}
        </select>
      </span>
    )
  }
}, 'BubbleSelect')

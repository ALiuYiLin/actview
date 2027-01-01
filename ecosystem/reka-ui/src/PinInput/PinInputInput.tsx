import {
  computed,
  defineComponent,
  nextTick,
  ref,
  watch,
} from 'actview'
import { getActiveElement } from '../internal/dom'
import { mergeEventHandlers } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { injectPinInputRootContext } from './context'

export interface PinInputInputProps extends PrimitiveProps {
  /** Position of the value this input binds to. */
  index: number
  /** When `true`, prevents the user from interacting with the pin input. */
  disabled?: boolean
}

const NUMBER_REG = /^\d*$/
const NON_NUMBER_REG = /\D/g

function findNextFocusableElement(
  elements: HTMLElement[],
  currentElement: HTMLElement,
  options: { goForward: boolean; loop: boolean },
  iterations = !elements.includes(currentElement)
    ? elements.length + 1
    : elements.length,
): HTMLElement | null {
  if (--iterations === 0) return null

  const index = elements.indexOf(currentElement)
  let newIndex: number
  if (index === -1) {
    newIndex = options.goForward ? 0 : elements.length - 1
  } else {
    newIndex = options.goForward ? index + 1 : index - 1
  }

  if (!options.loop && (newIndex < 0 || newIndex >= elements.length)) {
    return null
  }

  const adjustedNewIndex = (newIndex + elements.length) % elements.length
  const candidate = elements[adjustedNewIndex]
  if (!candidate) return null

  const isDisabled =
    candidate.hasAttribute('disabled') &&
    candidate.getAttribute('disabled') !== 'false'
  if (isDisabled) {
    return findNextFocusableElement(elements, candidate, options, iterations)
  }
  return candidate
}

export const PinInputInput = defineComponent(function PinInputInput(
  props: PinInputInputProps,
) {
  const context = injectPinInputRootContext('PinInputInput')
  const currentElement = ref<HTMLInputElement | null>(null)

  const inputElements = computed(() => Array.from(context.inputElements.value))
  const currentValue = computed(
    () => context.currentModelValue.value[props.index],
  )
  const disabled = computed(
    () => props.disabled === true || context.disabled.value,
  )
  const isOtpMode = computed(() => context.otp.value)
  const isPasswordMode = computed(() => context.mask.value)

  const mountedPosition = computed(() =>
    inputElements.value.indexOf(currentElement.value as HTMLInputElement),
  )

  const isComposing = ref(false)

  function focusNextInput() {
    const position = mountedPosition.value
    if (position >= 0) inputElements.value[position + 1]?.focus()
  }

  function removeTrailingEmptyStrings(input: any[]) {
    let i = input.length - 1
    while (i >= 0 && input[i] === '') {
      input.pop()
      i--
    }
    return input
  }

  function updateModelValueAt(index: number, value: string) {
    const tempModelValue = [...context.currentModelValue.value]

    if (context.isNumericMode.value) {
      const num = +value
      if (value === '' || Number.isNaN(num)) {
        tempModelValue[index] = undefined
      } else {
        tempModelValue[index] = num
      }
    } else {
      tempModelValue[index] = value
    }

    context.modelValue.value = removeTrailingEmptyStrings(tempModelValue)
  }

  function handleMultipleCharacter(values: string) {
    const tempModelValue = [...context.currentModelValue.value]
    const initialIndex =
      values.length >= inputElements.value.length
        ? 0
        : mountedPosition.value
    if (initialIndex < 0) return
    const lastIndex = Math.min(
      initialIndex + values.length,
      inputElements.value.length,
    )
    for (let i = initialIndex; i < lastIndex; i++) {
      const input = inputElements.value[i]
      if (input.disabled || input.hasAttribute('data-disabled')) continue
      const modelIndex = context.getModelIndex(input, i)
      const value = values[i - initialIndex]
      if (context.isNumericMode.value) {
        const num = Number.parseInt(value)
        if (Number.isNaN(num)) continue
        tempModelValue[modelIndex] = num
      } else {
        tempModelValue[modelIndex] = value
      }
      input.focus()
    }
    context.modelValue.value = tempModelValue
    inputElements.value[lastIndex]?.focus()
  }

  function handleInput(event: InputEvent) {
    if (isComposing.value || event.isComposing) return
    const target = event.target as HTMLInputElement

    if ((event.data?.length ?? 0) > 1) {
      handleMultipleCharacter(target.value)
      return
    }

    if (context.isNumericMode.value && !NUMBER_REG.test(target.value)) {
      target.value = target.value.replace(NON_NUMBER_REG, '')
      return
    }

    target.value = event.data || target.value.slice(-1)
    updateModelValueAt(props.index, target.value)

    // Removing the value (e.g. cutting it) keeps the focus on this input
    if (target.value) focusNextInput()
  }

  function updatePlaceholder() {
    nextTick(() => {
      const target = currentElement.value
      if (!target) return
      if (
        !target.value &&
        typeof document !== 'undefined' &&
        target === getActiveElement()
      ) {
        target.placeholder = ''
      } else {
        target.placeholder = context.placeholder.value
      }
    })
  }

  function getFirstEmptyInputIndex() {
    if (!context.otp.value) return -1
    return inputElements.value.findIndex((input, position) => {
      const value =
        context.currentModelValue.value[
          context.getModelIndex(input, position)
        ]
      return value === '' || value === undefined
    })
  }

  function getEarlierEmptyInput() {
    const firstEmptyInputIdx = getFirstEmptyInputIndex()
    if (
      firstEmptyInputIdx !== -1 &&
      firstEmptyInputIdx < mountedPosition.value
    ) {
      return inputElements.value[firstEmptyInputIdx]
    }
    return undefined
  }

  function handleArrowKeyDown(event: KeyboardEvent) {
    // Don't move between inputs mid-composition, arrow keys are used for IME candidate navigation
    if (isComposing.value || event.isComposing) return

    const right = event.key === 'ArrowRight'
    const left = event.key === 'ArrowLeft'
    const home = event.key === 'Home'
    const end = event.key === 'End'
    if (!right && !left && !home && !end) return

    // In OTP mode, arrow keys must not move past the first empty input
    const firstEmptyInputIdx = getFirstEmptyInputIndex()
    const itemsArray =
      firstEmptyInputIdx === -1
        ? inputElements.value
        : inputElements.value.slice(0, firstEmptyInputIdx + 1)
    if (!itemsArray.length) return

    const current = getActiveElement() as HTMLElement | null
    if (!current) return

    event.preventDefault()

    let item: HTMLElement | null = null
    if (right || left) {
      const goForward = context.dir.value === 'ltr' ? right : left
      item = findNextFocusableElement(itemsArray, current, {
        goForward,
        loop: false,
      })
    } else if (home) {
      item = itemsArray[0] ?? null
    } else {
      item = itemsArray[itemsArray.length - 1] ?? null
    }
    item?.focus()
  }

  function handleBackspace(event: KeyboardEvent) {
    event.preventDefault()
    const target = event.target as HTMLInputElement

    if (target.value) {
      updateModelValueAt(props.index, '')
    } else {
      const previousPosition = mountedPosition.value - 1
      const prevEl = inputElements.value[previousPosition]
      if (
        prevEl &&
        !prevEl.disabled &&
        !prevEl.hasAttribute('data-disabled')
      ) {
        prevEl.focus()
        updateModelValueAt(
          context.getModelIndex(prevEl, previousPosition),
          '',
        )
      }
    }
  }

  function handleDelete(event: KeyboardEvent) {
    if (event.key === 'Delete') {
      event.preventDefault()
      updateModelValueAt(props.index, '')
    }
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Backspace') {
      handleBackspace(event)
      return
    }
    if (event.key === 'Delete') {
      handleDelete(event)
      return
    }
    handleArrowKeyDown(event)
  }

  function handleMouseDown(event: MouseEvent) {
    const earlierEmptyInput = getEarlierEmptyInput()
    if (!earlierEmptyInput) return
    // Prevent this input from receiving focus and send it to the first empty one instead
    event.preventDefault()
    earlierEmptyInput.focus()
  }

  function handleFocus(event: FocusEvent) {
    // Focus arriving from a sibling input (e.g. `Tab`) must not be redirected,
    // otherwise keyboard users get trapped inside the pin input
    const isFromSiblingInput = inputElements.value.includes(
      event.relatedTarget as HTMLInputElement,
    )
    if (!isFromSiblingInput) {
      const earlierEmptyInput = getEarlierEmptyInput()
      if (earlierEmptyInput) {
        earlierEmptyInput.focus()
        return
      }
    }

    const target = event.target as HTMLInputElement
    try {
      target.setSelectionRange(1, 1)
    } catch {
      // Some input types do not support selection ranges.
    }
    updatePlaceholder()
  }

  function handleBlur() {
    updatePlaceholder()
  }

  function handlePaste(event: ClipboardEvent) {
    event.preventDefault()
    const clipboardData = event.clipboardData
    if (!clipboardData) return

    const rawValues = clipboardData.getData('text')
    const values = context.isNumericMode.value
      ? rawValues.replace(NON_NUMBER_REG, '')
      : rawValues
    handleMultipleCharacter(values)
  }

  function processCompositionEnd(
    target: HTMLInputElement,
    data: string | null,
  ) {
    const value = data || target.value

    if (context.isNumericMode.value) {
      const filtered = value.replace(NON_NUMBER_REG, '')
      if (!filtered) {
        target.value = ''
        return
      }
      if (filtered.length > 1) {
        handleMultipleCharacter(filtered)
        return
      }
      target.value = filtered
      updateModelValueAt(props.index, filtered)
      focusNextInput()
      return
    }

    if (value.length > 1) {
      handleMultipleCharacter(value)
      return
    }

    target.value = value
    updateModelValueAt(props.index, value)
    focusNextInput()
  }

  function handleCompositionStart() {
    isComposing.value = true
  }

  function handleCompositionEnd(event: CompositionEvent) {
    const target = event.target as HTMLInputElement
    const data = event.data
    nextTick(() => {
      isComposing.value = false
      processCompositionEnd(target, data)
    })
  }

  watch(currentValue, updatePlaceholder)

  watch(
    [currentElement, () => props.index],
    ([element], _oldValue, onCleanup) => {
      if (!element) return
      const input = element as HTMLInputElement
      context.onInputElementChange(input, props.index)
      onCleanup(() => {
        const elements = new Set(context.inputElements.value)
        if (elements.delete(input)) context.inputElements.value = elements
      })
    },
    { flush: 'post' },
  )

  return () => {
    const {
      as = 'input',
      asChild = false,
      index: _index,
      disabled: _disabled,
      children,
      onInput,
      onKeyDown,
      onMouseDown,
      onFocus,
      onBlur,
      onPaste,
      onCompositionStart,
      onCompositionEnd,
      ...rest
    } = props
    const position = mountedPosition.value
    const isDisabled = disabled.value
    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        elementRef={currentElement}
        autocapitalize="none"
        autocomplete={isOtpMode.value ? 'one-time-code' : 'off'}
        type={isPasswordMode.value ? 'password' : 'text'}
        inputmode={context.isNumericMode.value ? 'numeric' : 'text'}
        pattern={context.isNumericMode.value ? '[0-9]*' : undefined}
        placeholder={context.placeholder.value}
        value={currentValue.value ?? ''}
        disabled={isDisabled ? true : undefined}
        data-disabled={isDisabled ? '' : undefined}
        data-complete={context.isCompleted.value ? '' : undefined}
        data-reka-pin-input=""
        aria-label={
          position < 0
            ? 'pin input'
            : `pin input ${position + 1} of ${inputElements.value.length}`
        }
        onInput={mergeEventHandlers(onInput, handleInput)}
        onKeyDown={mergeEventHandlers(onKeyDown, handleKeyDown)}
        onMouseDown={mergeEventHandlers(onMouseDown, handleMouseDown)}
        onFocus={mergeEventHandlers(onFocus, handleFocus)}
        onBlur={mergeEventHandlers(onBlur, handleBlur)}
        onPaste={mergeEventHandlers(onPaste, handlePaste)}
        onCompositionStart={mergeEventHandlers(
          onCompositionStart,
          handleCompositionStart,
        )}
        onCompositionEnd={mergeEventHandlers(
          onCompositionEnd,
          handleCompositionEnd,
        )}
      >
        {children}
      </Primitive>
    )
  }
}, 'PinInputInput')

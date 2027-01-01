import {
  computed,
  defineComponent,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'actview'
import type { VNodeChildren } from '@actview/jsx'
import { mergeEventHandlers } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useControllableState } from '../internal/state'
import { useListboxRootContext } from '../Listbox/context'
import { useComboboxRootContext } from './context'

export interface ComboboxInputScope {
  modelValue: string
}

export interface ComboboxInputProps extends PrimitiveProps {
  modelValue?: string
  defaultValue?: string
  autoFocus?: boolean
  disabled?: boolean
  /** Display text for the selected value (single selection only). */
  displayValue?: (value: any) => string
  /** Move focus to the input when the combobox opens. Defaults to true. */
  focusOnOpen?: boolean
  onUpdateModelValue?: (value: string) => void
  children?: VNodeChildren | ((scope: ComboboxInputScope) => any)
}

const FILTER_NAVIGATION_KEYS = new Set([
  'ArrowDown',
  'ArrowUp',
  'Home',
  'End',
])

export const ComboboxInput = defineComponent(function ComboboxInput(
  props: ComboboxInputProps,
) {
  const root = useComboboxRootContext('ComboboxInput')
  const listbox = useListboxRootContext('ComboboxInput')
  const elementRef = ref<HTMLElement | null>(null)
  const isComposing = ref(false)
  const displayedLabel = ref<string | undefined>(undefined)
  const inputModel = useControllableState<string>({
    value: () => props.modelValue,
    defaultValue: props.defaultValue ?? '',
    onChange: (value) => props.onUpdateModelValue?.(value),
  })
  const disabled = computed(
    () => props.disabled === true || root.disabled.value,
  )
  let focusTimer: ReturnType<typeof setTimeout> | undefined
  let blurTimer: ReturnType<typeof setTimeout> | undefined

  watch(
    () => props.focusOnOpen !== false,
    (value) => {
      root.focusInputOnOpen.value = value
    },
    { immediate: true, flush: 'sync' },
  )
  watch(
    elementRef,
    (element) => {
      root.onInputElementChange(
        typeof HTMLInputElement !== 'undefined' &&
          element instanceof HTMLInputElement
          ? element
          : null,
      )
    },
    { immediate: true, flush: 'sync' },
  )

  onMounted(() => {
    listbox.focusable.value = false
    if (props.autoFocus === true) {
      focusTimer = setTimeout(() => {
        focusTimer = undefined
        elementRef.value?.focus()
      }, 1)
    }
  })
  onBeforeUnmount(() => {
    if (focusTimer) clearTimeout(focusTimer)
    if (blurTimer) clearTimeout(blurTimer)
    listbox.focusable.value = true
    if (root.inputElement.value === elementRef.value) {
      root.onInputElementChange(null)
    }
  })

  const getSelectedLabel = (): string => {
    const value = root.modelValue.value
    if (props.displayValue) return props.displayValue(value)
    if (
      !root.multiple.value &&
      value != null &&
      typeof value !== 'object'
    ) {
      return value.toString()
    }
    return ''
  }
  const selectedLabel = computed<string | undefined>(() => {
    if (
      root.resetSearchTermOnSelect.value &&
      !root.isUserInputted.value
    ) {
      return getSelectedLabel()
    }
    return undefined
  })
  function resetSearchTerm(label = getSelectedLabel()): void {
    displayedLabel.value = label
    inputModel.value = label
    nextTick(() => {
      inputModel.value = inputModel.value
    })
  }

  const unsubReset = root.onResetSearchTerm(() => {
    resetSearchTerm()
  })
  const unsubSetText = root.onSetInputText((value) => {
    displayedLabel.value = undefined
    inputModel.value = value
  })
  onBeforeUnmount(() => {
    unsubReset()
    unsubSetText()
  })

  watch(
    root.modelValue,
    () => {
      if (!isComposing.value && selectedLabel.value !== undefined) {
        resetSearchTerm(selectedLabel.value)
      }
    },
    { immediate: true, deep: true },
  )
  watch(
    [selectedLabel, isComposing],
    ([label, composing]) => {
      if (composing || label === undefined) return
      if (displayedLabel.value === undefined) return
      if (label !== displayedLabel.value && inputModel.value === displayedLabel.value) {
        resetSearchTerm(label)
      }
    },
  )

  function processInputValue(value: string): void {
    displayedLabel.value = undefined
    if (!root.open.value) {
      root.onOpenChange(true)
      nextTick(() => {
        if (value) {
          root.filterSearch.value = value
          listbox.highlightFirstItem()
        }
      })
    } else {
      root.filterSearch.value = value
    }
  }
  const updateFromTarget = (target: EventTarget | null): void => {
    if (!(target instanceof HTMLInputElement)) return
    inputModel.value = target.value
    processInputValue(target.value)
  }
  const handleInput = (event: Event): void => {
    if (isComposing.value) return
    updateFromTarget(event.target)
  }
  const handleCompositionStart = (): void => {
    isComposing.value = true
    listbox.onCompositionStart()
  }
  const handleCompositionEnd = (event: Event): void => {
    isComposing.value = false
    const target = event.target
    if (
      target instanceof HTMLInputElement &&
      ((event as any).data !== '' || target.value !== displayedLabel.value)
    ) {
      inputModel.value = target.value
      processInputValue(target.value)
    }
    listbox.onCompositionEnd()
  }
  const handleKeyDown = (event: KeyboardEvent): void => {
    if (FILTER_NAVIGATION_KEYS.has(event.key)) {
      if (isComposing.value) return
      event.preventDefault()
      if (!root.open.value && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
        root.onOpenChange(true)
      }
      if (root.open.value) listbox.onKeydownNavigation(event)
      return
    }
    if (event.key === 'Enter') {
      if (isComposing.value) return
      listbox.onKeydownEnter(event)
    }
  }
  const handleFocus = (): void => {
    if (root.openOnFocus.value && !root.open.value) {
      root.onOpenChange(true)
    }
  }
  const handleClick = (): void => {
    if (root.openOnClick.value && !root.open.value) {
      root.onOpenChange(true)
    }
  }
  const handleBlur = (event: FocusEvent): void => {
    if (!root.open.value) return
    const nextFocus = event.relatedTarget as Element | null
    if (!nextFocus) return
    const isInsideRoot = root.parentElement.value?.contains(nextFocus)
    const content = document.getElementById(root.contentId.value)
    const isInsideContent = content?.contains(nextFocus)
    if (isInsideRoot || isInsideContent) return
    if (blurTimer) clearTimeout(blurTimer)
    blurTimer = setTimeout(() => {
      blurTimer = undefined
      if (!root.open.value) return
      const active = document.activeElement
      const stillOutside =
        !root.parentElement.value?.contains(active) &&
        !document.getElementById(root.contentId.value)?.contains(active)
      if (stillOutside) root.onOpenChange(false)
    }, 0)
  }

  return () => {
    const {
      as = 'input',
      asChild = false,
      modelValue: _modelValue,
      defaultValue: _defaultValue,
      autoFocus: _autoFocus,
      disabled: _disabled,
      displayValue: _displayValue,
      focusOnOpen: _focusOnOpen,
      onUpdateModelValue: _onUpdateModelValue,
      children,
      onInput,
      onKeyDown,
      onFocus,
      onClick,
      onBlur,
      onCompositionStart,
      onCompositionEnd,
      ...rest
    } = props
    const rendered =
      typeof children === 'function'
        ? children({ modelValue: inputModel.value })
        : children
    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        elementRef={elementRef}
        type="text"
        role="combobox"
        aria-expanded={root.open.value}
        aria-controls={
          root.open.value ? root.contentId.value : undefined
        }
        aria-activedescendant={
          root.open.value
            ? listbox.highlightedElement.value?.id
            : undefined
        }
        aria-autocomplete="list"
        autocomplete="off"
        value={inputModel.value}
        disabled={disabled.value ? true : undefined}
        data-disabled={disabled.value ? '' : undefined}
        aria-disabled={disabled.value || undefined}
        onInput={mergeEventHandlers(onInput, handleInput)}
        onKeyDown={mergeEventHandlers(onKeyDown, handleKeyDown)}
        onFocus={mergeEventHandlers(onFocus, handleFocus)}
        onClick={mergeEventHandlers(onClick, handleClick)}
        onBlur={mergeEventHandlers(onBlur, handleBlur)}
        onCompositionStart={mergeEventHandlers(
          onCompositionStart,
          handleCompositionStart,
        )}
        onCompositionEnd={mergeEventHandlers(
          onCompositionEnd,
          handleCompositionEnd,
        )}
      >
        {rendered}
      </Primitive>
    )
  }
}, 'ComboboxInput')

import {
  computed,
  defineComponent,
  onBeforeUnmount,
  onMounted,
  ref,
} from 'actview'
import type { VNodeChildren } from '@actview/jsx'
import { mergeEventHandlers } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useControllableState } from '../internal/state'
import { useListboxRootContext } from './context'

export interface ListboxFilterScope {
  modelValue: string
}

export interface ListboxFilterProps extends PrimitiveProps {
  modelValue?: string
  autoFocus?: boolean
  disabled?: boolean
  onUpdateModelValue?: (value: string) => void
  children?: VNodeChildren | ((scope: ListboxFilterScope) => any)
}

const FILTER_NAVIGATION_KEYS = new Set([
  'ArrowDown',
  'ArrowUp',
  'Home',
  'End',
])

export const ListboxFilter = defineComponent(function ListboxFilter(
  props: ListboxFilterProps,
) {
  const root = useListboxRootContext('ListboxFilter')
  const modelValue = useControllableState<string>({
    value: () => props.modelValue,
    defaultValue: '',
    onChange: (value) => props.onUpdateModelValue?.(value),
  })
  const elementRef = ref<HTMLElement | null>(null)
  const isComposing = ref(false)
  const disabled = computed(
    () => props.disabled === true || root.disabled.value,
  )
  const activedescendant = computed(
    () => root.highlightedElement.value?.id,
  )
  let focusTimer: ReturnType<typeof setTimeout> | undefined

  onMounted(() => {
    root.focusable.value = false
    if (props.autoFocus === true) {
      focusTimer = setTimeout(() => {
        focusTimer = undefined
        elementRef.value?.focus()
      }, 1)
    }
  })
  onBeforeUnmount(() => {
    if (focusTimer) clearTimeout(focusTimer)
    root.focusable.value = true
  })

  const updateFromTarget = (target: EventTarget | null): void => {
    if (!(target instanceof HTMLInputElement)) return
    modelValue.value = target.value
  }
  const handleInput = (event: Event): void => {
    if (isComposing.value) return
    updateFromTarget(event.target)
    root.highlightFirstItem()
  }
  const handleCompositionStart = (): void => {
    isComposing.value = true
    root.onCompositionStart()
  }
  const handleCompositionEnd = (event: Event): void => {
    isComposing.value = false
    updateFromTarget(event.target)
    root.onCompositionEnd()
    root.highlightFirstItem()
  }
  const handleKeyDown = (event: KeyboardEvent): void => {
    if (FILTER_NAVIGATION_KEYS.has(event.key)) {
      if (isComposing.value) return
      event.preventDefault()
      root.onKeydownNavigation(event)
      return
    }
    if (event.key === 'Enter') {
      if (isComposing.value) return
      root.onKeydownEnter(event)
    }
  }

  return () => {
    const {
      as = 'input',
      asChild = false,
      modelValue: _modelValue,
      autoFocus: _autoFocus,
      disabled: _disabled,
      onUpdateModelValue: _onUpdateModelValue,
      children,
      onInput,
      onKeyDown,
      onCompositionStart,
      onCompositionEnd,
      ...rest
    } = props
    const rendered =
      typeof children === 'function'
        ? children({ modelValue: modelValue.value })
        : children
    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        elementRef={elementRef}
        type="text"
        value={modelValue.value}
        disabled={disabled.value ? true : undefined}
        data-disabled={disabled.value ? '' : undefined}
        aria-disabled={disabled.value || undefined}
        aria-activedescendant={activedescendant.value}
        onInput={mergeEventHandlers(onInput, handleInput)}
        onKeyDown={mergeEventHandlers(onKeyDown, handleKeyDown)}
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
}, 'ListboxFilter')

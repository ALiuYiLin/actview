import {
  computed,
  defineComponent,
  onBeforeUnmount,
  onMounted,
  ref,
  useId,
} from 'actview'
import { createElement } from '@actview/jsx'
import type { VNodeChildren } from '@actview/jsx'
import { mergeEventHandlers } from '../internal/merge'
import { ListboxItem } from '../Listbox/ListboxItem'
import type { ListboxItemProps } from '../Listbox/ListboxItem'
import {
  useComboboxGroupContext,
  useComboboxRootContext,
} from './context'

export interface ComboboxItemProps extends ListboxItemProps {
  /** Plain-text representation used for filtering when children are complex. */
  textValue?: string
  children?: VNodeChildren | ((scope: { selected: boolean }) => any)
}

export const ComboboxItem = defineComponent(function ComboboxItem(
  props: ComboboxItemProps,
) {
  if (props.value === '') {
    throw new Error(
      '[reka-ui] ComboboxItem must not have an empty string value; Combobox reserves "" to clear the selection.',
    )
  }
  const root = useComboboxRootContext('ComboboxItem')
  const group = useComboboxGroupContext()
  const generatedId = useId()
  const id = `${generatedId}-combobox-item`
  const elementRef = ref<HTMLElement | null>(null)
  const disabled = computed(
    () => root.disabled.value || props.disabled === true,
  )

  const isRender = computed(() => {
    if (
      root.isVirtual.value ||
      root.ignoreFilter.value ||
      !root.filterSearch.value
    ) {
      return true
    }
    const filteredCurrentItem = root.filterState.value.items.get(id)
    if (filteredCurrentItem === undefined) return true
    return filteredCurrentItem > 0
  })

  onMounted(() => {
    const element =
      elementRef.value ??
      (typeof document !== 'undefined'
        ? (document.getElementById(id) as HTMLElement | null)
        : null)
    const text =
      props.textValue ||
      element?.textContent ||
      element?.innerText ||
      String(props.value ?? '')
    root.registerItem(id, text, group?.id.value)
  })
  onBeforeUnmount(() => {
    root.unregisterItem(id, group?.id.value)
  })

  const handleSelect = (event: {
    defaultPrevented?: boolean
    preventDefault?: () => void
  }): void => {
    props.onSelect?.(event as any)
    if (event.defaultPrevented) return
    if (disabled.value) return
    if (!root.multiple.value) {
      event.preventDefault?.()
      root.onOpenChange(false)
      root.modelValue.value = props.value
    } else {
      root.inputElement.value?.focus()
    }
  }

  return () => {
    const {
      as,
      asChild,
      value,
      disabled: _disabled,
      textValue: _textValue,
      onSelect: _onSelect,
      children,
      onMouseDown,
      id: _id,
      elementRef: _elementRef,
      ...rest
    } = props
    if (!isRender.value) return null
    const renderedChildren =
      typeof children === 'function'
        ? children
        : (children ?? value)
    return createElement(ListboxItem, {
      ...rest,
      as,
      asChild,
      id,
      value,
      disabled: disabled.value,
      elementRef,
      onMouseDown: mergeEventHandlers(onMouseDown, (event: MouseEvent) =>
        event.preventDefault(),
      ),
      onSelect: handleSelect,
      children: renderedChildren,
    })
  }
}, 'ComboboxItem')

import {
  computed,
  defineComponent,
  onBeforeUnmount,
  ref,
  watch,
} from 'actview'
import type { VNodeChildren } from '@actview/jsx'
import { mergeStyle } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useSelectRootContext } from './context'
import { valueComparator } from './utils'

export interface SelectValueScope {
  selectedLabel: string[]
  modelValue: any
}

export interface SelectValueProps extends PrimitiveProps {
  placeholder?: string
  children?: VNodeChildren | ((scope: SelectValueScope) => any)
}

export const SelectValue = defineComponent(function SelectValue(
  props: SelectValueProps,
) {
  const root = useSelectRootContext('SelectValue')
  const elementRef = ref<HTMLElement | null>(null)
  watch(
    elementRef,
    (element) => {
      root.valueElement.value = element
    },
    { immediate: true, flush: 'sync' },
  )
  onBeforeUnmount(() => {
    if (root.valueElement.value === elementRef.value) {
      root.valueElement.value = null
    }
  })

  const selectedLabel = computed<string[]>(() => {
    // Read the text version so a late-mounted SelectItemText invalidates the
    // label cache.
    root.textVersion.value
    const options = root.options.value
    const getOption = (value: any) =>
      options.find((option) =>
        valueComparator(value, option.value, root.by),
      )
    const model = root.modelValue.value
    if (Array.isArray(model)) {
      return model
        .map((value) => getOption(value)?.textContent() ?? '')
        .filter(Boolean)
    }
    const label = getOption(model)?.textContent() ?? ''
    return label ? [label] : []
  })
  const text = computed(() =>
    selectedLabel.value.length > 0
      ? selectedLabel.value.join(', ')
      : (props.placeholder ?? ''),
  )

  return () => {
    const {
      as = 'span',
      asChild = false,
      placeholder = '',
      children,
      style,
      ...rest
    } = props
    const rendered =
      typeof children === 'function'
        ? children({
            selectedLabel: selectedLabel.value,
            modelValue: root.modelValue.value,
          })
        : (children ?? text.value)
    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        elementRef={elementRef}
        style={mergeStyle(style, { pointerEvents: 'none' })}
        data-placeholder={
          selectedLabel.value.length > 0
            ? undefined
            : placeholder
        }
      >
        {rendered}
      </Primitive>
    )
  }
}, 'SelectValue')

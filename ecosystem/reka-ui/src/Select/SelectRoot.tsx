import {
  computed,
  defineComponent,
  ref,
  useId,
} from 'actview'
import { createElement } from '@actview/jsx'
import type { VNodeChildren } from '@actview/jsx'
import { PopperRoot } from '../internal/popper'
import { useControllableState } from '../internal/state'
import { BubbleSelect } from './BubbleSelect'
import { SelectRootContext } from './context'
import type {
  SelectDirection,
  SelectOptionRecord,
  SelectRootContextValue,
} from './context'
import { compare, valueComparator } from './utils'
import type { ValueComparator } from './utils'

export interface SelectRootScope {
  modelValue: any
  open: boolean
}

export interface SelectRootProps {
  open?: boolean
  defaultOpen?: boolean
  modelValue?: any
  defaultValue?: any
  /** Native option value used when the model value is nullish. */
  nullableValue?: string
  by?: ValueComparator
  dir?: SelectDirection
  multiple?: boolean
  autocomplete?: string
  disabled?: boolean
  required?: boolean
  name?: string
  onOpenChange?: (open: boolean) => void
  onUpdateModelValue?: (value: any) => void
  children?: VNodeChildren | ((scope: SelectRootScope) => any)
}

export const SelectRoot = defineComponent(function SelectRoot(
  props: SelectRootProps,
) {
  const multiple = computed(() => props.multiple === true)
  const disabled = computed(() => props.disabled === true)
  const required = computed(() => props.required === true)
  const dir = computed<SelectDirection>(() => props.dir ?? 'ltr')
  const modelValue = useControllableState<any>({
    value: () => props.modelValue,
    defaultValue:
      props.defaultValue !== undefined
        ? props.defaultValue
        : props.multiple === true
          ? []
          : undefined,
    onChange: (value) => props.onUpdateModelValue?.(value),
  })
  const open = useControllableState<boolean>({
    value: () => props.open,
    defaultValue: props.defaultOpen ?? false,
    onChange: (value) => props.onOpenChange?.(value),
  })
  const baseId = useId()
  const triggerElement = ref<HTMLElement | null>(null)
  const valueElement = ref<HTMLElement | null>(null)
  const contentId = ref(`${baseId}-select-content`)
  const triggerPointerDownPosRef = ref<{ x: number; y: number } | null>(
    null,
  )
  const options = ref<SelectOptionRecord[]>([])
  const textVersion = ref(0)

  const isEmptyModelValue = computed(() => {
    const value = modelValue.value
    if (multiple.value && Array.isArray(value)) return value.length === 0
    return value === undefined || value === null
  })

  const addOption = (option: SelectOptionRecord): void => {
    const existing = options.value.find((current) =>
      compare(current.value, option.value, props.by),
    )
    if (existing) {
      removeOption(existing)
    }
    options.value = [...options.value, option]
  }
  const removeOption = (option: SelectOptionRecord): void => {
    const existing = options.value.find((current) =>
      compare(current.value, option.value, props.by),
    )
    if (!existing) return
    options.value = options.value.filter((current) => current !== existing)
  }
  const notifyOptionTextChange = (): void => {
    textVersion.value++
  }

  const handleValueChange = (value: any): void => {
    if (multiple.value) {
      const array = Array.isArray(modelValue.value)
        ? [...modelValue.value]
        : []
      const index = array.findIndex((entry) =>
        compare(entry, value, props.by),
      )
      if (index === -1) array.push(value)
      else array.splice(index, 1)
      modelValue.value = array
      return
    }
    modelValue.value = value
  }

  const context: SelectRootContextValue = {
    open,
    modelValue,
    multiple,
    disabled,
    required,
    dir,
    by: props.by,
    triggerElement,
    valueElement,
    contentId,
    triggerPointerDownPosRef,
    isEmptyModelValue,
    options,
    textVersion,
    onOpenChange: (value) => {
      open.value = value
    },
    onValueChange: handleValueChange,
    addOption,
    removeOption,
    notifyOptionTextChange,
    isSelectedValue: (value) =>
      valueComparator(modelValue.value, value, props.by),
  }

  return () => {
    const {
      open: _open,
      defaultOpen: _defaultOpen,
      modelValue: _modelValue,
      defaultValue: _defaultValue,
      nullableValue,
      by: _by,
      dir: _dir,
      multiple: _multiple,
      autocomplete,
      disabled: _disabled,
      required: _required,
      name,
      onOpenChange: _onOpenChange,
      onUpdateModelValue: _onUpdateModelValue,
      children,
    } = props
    const rendered =
      typeof children === 'function'
        ? children({ modelValue: modelValue.value, open: open.value })
        : children
    const nodes: any[] = [rendered]
    if (name) {
      nodes.push(
        <BubbleSelect
          name={name}
          autocomplete={autocomplete}
          disabled={disabled.value}
          multiple={multiple.value}
          required={required.value}
          nullableValue={nullableValue}
        />,
      )
    }
    return createElement(SelectRootContext.Provider, {
      value: context,
      children: createElement(PopperRoot, {
        children: nodes.length === 1 ? nodes[0] : nodes,
      }),
    })
  }
}, 'SelectRoot')

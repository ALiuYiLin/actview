import {
  computed,
  defineComponent,
  nextTick,
  ref,
  useId,
  watch,
} from 'actview'
import { createElement } from '@actview/jsx'
import type { VNodeChildren } from '@actview/jsx'
import { ListboxRoot } from '../Listbox/ListboxRoot'
import type {
  ListboxRootProps,
  ListboxRootScope,
} from '../Listbox/ListboxRoot'
import { mergeStyle } from '../internal/merge'
import { PopperRoot } from '../internal/popper'
import { useControllableState } from '../internal/state'
import { ComboboxRootContext } from './context'
import type {
  ComboboxDirection,
  ComboboxFilterState,
  ComboboxRootContextValue,
} from './context'

export interface ComboboxRootScope {
  open: boolean
  modelValue: any
}

export interface ComboboxRootProps
  extends Omit<
    ListboxRootProps,
    | 'orientation'
    | 'selectionBehavior'
    | 'keepFocusOnValueChange'
    | 'children'
    | 'onUpdateModelValue'
  > {
  open?: boolean
  defaultOpen?: boolean
  resetSearchTermOnBlur?: boolean
  resetSearchTermOnSelect?: boolean
  openOnFocus?: boolean
  openOnClick?: boolean
  ignoreFilter?: boolean
  resetModelValueOnClear?: boolean
  clearValue?: () => any
  unmountOnHide?: boolean
  onUpdateModelValue?: (value: any) => void
  onOpenChange?: (open: boolean) => void
  children?: VNodeChildren | ((scope: ComboboxRootScope) => any)
}

export const ComboboxRoot = defineComponent(function ComboboxRoot(
  props: ComboboxRootProps,
) {
  const open = useControllableState<boolean>({
    value: () => props.open,
    defaultValue: props.defaultOpen ?? false,
    onChange: (value) => props.onOpenChange?.(value),
  })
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
  const multiple = computed(() => props.multiple === true)
  const disabled = computed(() => props.disabled === true)
  const dir = computed<ComboboxDirection>(() => props.dir ?? 'ltr')
  const ignoreFilter = computed(() => props.ignoreFilter === true)
  const resetSearchTermOnSelect = computed(
    () => props.resetSearchTermOnSelect !== false,
  )
  const resetSearchTermOnBlur = computed(
    () => props.resetSearchTermOnBlur !== false,
  )
  const openOnFocus = computed(() => props.openOnFocus === true)
  const openOnClick = computed(() => props.openOnClick === true)
  const resetModelValueOnClear = computed(
    () => props.resetModelValueOnClear === true,
  )
  const unmountOnHide = computed(() => props.unmountOnHide !== false)
  const highlightOnHover = computed(() => props.highlightOnHover !== false)
  const loop = computed(() => props.loop === true)

  const baseId = useId()
  const contentId = ref(`${baseId}-combobox-content`)
  const inputElement = ref<HTMLInputElement | null>(null)
  const triggerElement = ref<HTMLElement | null>(null)
  const parentElement = ref<HTMLElement | null>(null)
  const focusInputOnOpen = ref(true)
  const isUserInputted = ref(false)
  const isVirtual = ref(false)
  const filterSearch = ref('')
  const allItems = ref<Map<string, string>>(new Map())
  const allGroups = ref<Map<string, Set<string>>>(new Map())
  const itemsVersion = ref(0)
  let listboxController: ListboxRootScope | null = null

  const resetListeners = new Set<() => void>()
  const setTextListeners = new Set<(value: string) => void>()
  const onResetSearchTerm = (listener: () => void): (() => void) => {
    resetListeners.add(listener)
    return () => {
      resetListeners.delete(listener)
    }
  }
  const requestResetSearchTerm = (): void => {
    for (const listener of [...resetListeners]) listener()
  }
  const onSetInputText = (
    listener: (value: string) => void,
  ): (() => void) => {
    setTextListeners.add(listener)
    return () => {
      setTextListeners.delete(listener)
    }
  }
  const requestSetInputText = (value: string): void => {
    for (const listener of [...setTextListeners]) listener(value)
  }

  const filterState = computed<ComboboxFilterState>(() => {
    itemsVersion.value
    const search = filterSearch.value
    if (!search || props.ignoreFilter === true) {
      return {
        count: allItems.value.size,
        items: new Map(),
        groups: new Set(allGroups.value.keys()),
      }
    }
    const query = search.toLowerCase()
    const items = new Map<string, number>()
    let count = 0
    for (const [id, text] of allItems.value) {
      const match = (text ?? '').toLowerCase().includes(query)
      items.set(id, match ? 1 : 0)
      if (match) count++
    }
    const groups = new Set<string>()
    for (const [groupId, members] of allGroups.value) {
      for (const id of members) {
        if ((items.get(id) ?? 0) > 0) {
          groups.add(groupId)
          break
        }
      }
    }
    return { count, items, groups }
  })

  const isEmpty = computed(() =>
    props.ignoreFilter === true
      ? allItems.value.size === 0
      : filterState.value.count === 0,
  )

  const registerItem = (
    id: string,
    text: string,
    groupId?: string,
  ): void => {
    allItems.value.set(id, text)
    if (groupId) {
      if (!allGroups.value.has(groupId)) {
        allGroups.value.set(groupId, new Set())
      }
      allGroups.value.get(groupId)!.add(id)
    }
    itemsVersion.value++
  }
  const unregisterItem = (id: string, groupId?: string): void => {
    allItems.value.delete(id)
    if (groupId) allGroups.value.get(groupId)?.delete(id)
    itemsVersion.value++
  }
  const registerGroup = (id: string): void => {
    if (!allGroups.value.has(id)) allGroups.value.set(id, new Set())
    itemsVersion.value++
  }
  const unregisterGroup = (id: string): void => {
    allGroups.value.delete(id)
    itemsVersion.value++
  }

  const getClearValue = (): any => {
    const clearValue = props.clearValue ? props.clearValue() : null
    if (props.multiple === true) {
      return Array.isArray(clearValue) ? clearValue : []
    }
    return clearValue
  }

  const onOpenChange = async (value: boolean): Promise<void> => {
    open.value = value
    filterSearch.value = ''
    if (value) {
      await nextTick()
      if (!open.value) return
      listboxController?.highlightSelected()
      isUserInputted.value = true
      if (focusInputOnOpen.value) inputElement.value?.focus()
    } else {
      isUserInputted.value = false
      listboxController?.clearHighlight()
      setTimeout(() => {
        if (!open.value && resetSearchTermOnBlur.value) {
          requestResetSearchTerm()
        }
      }, 1)
    }
  }

  watch(open, (isOpen) => {
    if (!isOpen) {
      isUserInputted.value = false
      listboxController?.clearHighlight()
    }
  })

  const context: ComboboxRootContextValue = {
    modelValue,
    multiple,
    disabled,
    open,
    onOpenChange,
    contentId,
    isUserInputted,
    isVirtual,
    inputElement,
    onInputElementChange: (element) => {
      inputElement.value = element
    },
    focusInputOnOpen,
    triggerElement,
    onTriggerElementChange: (element) => {
      triggerElement.value = element
    },
    parentElement,
    resetSearchTermOnSelect,
    resetSearchTermOnBlur,
    onResetSearchTerm,
    requestResetSearchTerm,
    onSetInputText,
    requestSetInputText,
    allItems,
    allGroups,
    itemsVersion,
    filterSearch,
    filterState,
    ignoreFilter,
    openOnFocus,
    openOnClick,
    resetModelValueOnClear,
    getClearValue,
    unmountOnHide,
    isEmpty,
    dir,
    highlightOnHover,
    loop,
    registerItem,
    unregisterItem,
    registerGroup,
    unregisterGroup,
  }

  return () => {
    const {
      as,
      asChild,
      modelValue: _modelValue,
      defaultValue: _defaultValue,
      open: _open,
      defaultOpen: _defaultOpen,
      disabled: _disabled,
      dir: _dir,
      multiple: _multiple,
      max,
      name,
      required,
      highlightOnHover: _highlightOnHover,
      loop: _loop,
      by,
      resetSearchTermOnBlur: _resetSearchTermOnBlur,
      resetSearchTermOnSelect: _resetSearchTermOnSelect,
      openOnFocus: _openOnFocus,
      openOnClick: _openOnClick,
      ignoreFilter: _ignoreFilter,
      resetModelValueOnClear: _resetModelValueOnClear,
      clearValue: _clearValue,
      unmountOnHide: _unmountOnHide,
      onUpdateModelValue: _onUpdateModelValue,
      onOpenChange: _onOpenChange,
      onHighlight,
      onInvalid,
      style,
      children,
      ...rest
    } = props
    const renderedChildren =
      typeof children === 'function'
        ? children({ open: open.value, modelValue: modelValue.value })
        : children
    return createElement(PopperRoot, {
      children: (
        <ListboxRoot
          {...rest}
          as={as}
          asChild={asChild}
          elementRef={parentElement}
          dir={dir.value}
          multiple={multiple.value}
          max={max}
          name={name}
          required={required}
          disabled={disabled.value}
          highlightOnHover={highlightOnHover.value}
          loop={loop.value}
          by={by}
          modelValue={modelValue.value}
          style={mergeStyle(style, {
            pointerEvents: open.value ? 'auto' : undefined,
          })}
          onUpdateModelValue={(value: any) => {
            modelValue.value = value
          }}
          onHighlight={onHighlight}
          onInvalid={onInvalid}
        >
          {(scope: ListboxRootScope) => {
            listboxController = scope
            return createElement(ComboboxRootContext.Provider, {
              value: context,
              children: renderedChildren,
            })
          }}
        </ListboxRoot>
      ),
    })
  }
}, 'ComboboxRoot')

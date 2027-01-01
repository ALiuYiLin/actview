import {
  computed,
  defineComponent,
  onBeforeUnmount,
  ref,
  useContext,
  useId,
} from 'actview'
import { createElement } from '@actview/jsx'
import type { VNodeChildren } from '@actview/jsx'
import { containsValue } from '../internal/equality'
import { mergeEventHandlers } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useRovingFocusItem } from '../internal/rovingFocus'
import { useControllableState } from '../internal/state'
import { VISUALLY_HIDDEN_STYLE } from '../internal/visuallyHidden'
import { CheckboxContext } from './context'
import type { CheckboxContextValue } from './context'
import { CheckboxGroupContext } from './groupContext'
import {
  getParentState,
  getParentToggleValue,
  getState,
  isEqualValue,
  isIndeterminate,
} from './utils'
import type { CheckedState } from './utils'

export interface CheckboxRootScope<
  TrueValue = boolean,
  FalseValue = TrueValue,
> {
  modelValue: TrueValue | FalseValue | 'indeterminate' | null | undefined
  state: CheckedState
}

export interface CheckboxRootProps<TrueValue = boolean, FalseValue = TrueValue>
  extends PrimitiveProps {
  /** Controlled value; `undefined` means uncontrolled. */
  modelValue?: TrueValue | FalseValue | 'indeterminate' | null
  /** Initial value for an uncontrolled checkbox. */
  defaultValue?: TrueValue | FalseValue | 'indeterminate'
  trueValue?: TrueValue
  falseValue?: FalseValue
  disabled?: boolean
  required?: boolean
  /** In CheckboxGroupRoot, make this the parent all-values checkbox. */
  parent?: boolean
  /** Name of the native hidden checkbox input used for form submission. */
  name?: string
  /** Value submitted when checked, or the value represented inside a group. */
  value?: unknown
  /** Called with the requested next checked value. */
  onUpdateModelValue?: (value: TrueValue | FalseValue | 'indeterminate') => void
  children?:
    | VNodeChildren
    | ((scope: CheckboxRootScope<TrueValue, FalseValue>) => any)
}

export const CheckboxRoot = defineComponent(function CheckboxRoot(
  props: CheckboxRootProps<any, any>,
) {
  const group = useContext(CheckboxGroupContext)
  const trueValue = computed(() =>
    props.trueValue !== undefined ? props.trueValue : true,
  )
  const falseValue = computed(() =>
    props.falseValue !== undefined ? props.falseValue : false,
  )
  const initialDefault =
    props.defaultValue !== undefined ? props.defaultValue : falseValue.value
  const modelValue = useControllableState<any>({
    value: () => props.modelValue,
    defaultValue: initialDefault,
    onChange: (value) => props.onUpdateModelValue?.(value),
  })
  const nativeDisabled = computed(
    () => (group ? group.disabled.value : false) || props.disabled === true,
  )
  const maxBlocked = computed(() => {
    if (!group || props.parent) return false
    const max = group.max.value
    if (max == null) return false
    return (
      !containsValue(group.modelValue.value, props.value) &&
      group.modelValue.value.length >= max
    )
  })
  const interactionDisabled = computed(
    () => nativeDisabled.value || maxBlocked.value,
  )
  const state = computed<CheckedState>(() => {
    if (group) {
      if (props.parent) {
        return getParentState(
          group.allValues.value ?? [],
          group.modelValue.value,
        )
      }
      return containsValue(group.modelValue.value, props.value)
        ? true
        : false
    }
    const value = modelValue.value
    if (isIndeterminate(value)) return 'indeterminate'
    return isEqualValue(value, trueValue.value) ? true : false
  })
  const generatedId = useId()
  const resolvedId = computed(() => props.id ?? generatedId)
  const elementRef = ref<HTMLElement | null>(null)
  const roving = useRovingFocusItem({
    enabled: () => !!group && group.rovingFocus.value,
    disabled: () => nativeDisabled.value,
    // Checkbox groups treat every item as inactive: the first enabled item is
    // the group's tab stop, even when a later item is checked.
    active: () => false,
  })
  const context: CheckboxContextValue = {
    state,
    disabled: nativeDisabled,
  }

  if (group && !props.parent) {
    const record = {
      value: () => props.value,
      disabled: () => nativeDisabled.value,
      id: () => resolvedId.value as string | undefined,
    }
    group.registerItem(record)
    onBeforeUnmount(() => group.unregisterItem(record))
  }

  const parentAriaControls = computed(() => {
    if (!group || !props.parent) return undefined
    const all = group.allValues.value
    if (!all) return undefined
    const ids = group.items.value
      .filter((item) => containsValue(all, item.value()))
      .map((item) => item.id())
      .filter(Boolean)
    return ids.length > 0 ? ids.join(' ') : undefined
  })

  const scopeModelValue = computed(() => {
    if (!group) return modelValue.value
    if (props.parent) {
      return state.value === 'indeterminate' ? 'indeterminate' : state.value
    }
    return state.value
  })

  function toggleValue(): void {
    if (interactionDisabled.value) return
    if (group) {
      const current = [...group.modelValue.value]
      if (props.parent) {
        const all = group.allValues.value ?? []
        const isDisabledValue = (value: any): boolean =>
          group.items.value.some(
            (item) =>
              isEqualValue(item.value(), value) && item.disabled(),
          )
        group.changeArray(
          getParentToggleValue(
            all,
            current,
            isDisabledValue,
            group.max.value,
          ),
        )
        return
      }
      const index = current.findIndex((item) =>
        isEqualValue(item, props.value),
      )
      if (index >= 0) {
        current.splice(index, 1)
      } else {
        if (group.max.value != null && current.length >= group.max.value) return
        current.push(props.value)
      }
      group.changeArray(current)
      return
    }
    const next =
      state.value === true ? falseValue.value : trueValue.value
    modelValue.value = next
  }
  const handleClick = (event: MouseEvent): void => {
    if (interactionDisabled.value || event.defaultPrevented) return
    toggleValue()
  }
  const handleKeyDown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented) return
    if (event.key === 'Enter') {
      // WAI-ARIA checkboxes activate with Space, not Enter. For native buttons
      // this also prevents the synthetic click caused by Enter.
      event.preventDefault()
      return
    }
    if (event.key !== ' ' && event.key !== 'Spacebar') return
    const target = event.target as HTMLElement | null
    const nativeButton = target?.tagName === 'BUTTON' || target?.tagName === 'INPUT'
    if (nativeButton) return
    event.preventDefault()
    if (interactionDisabled.value) return
    toggleValue()
  }

  return () => {
    const {
      as = 'button',
      asChild = false,
      modelValue: _modelValue,
      defaultValue: _defaultValue,
      trueValue: _trueValue,
      falseValue: _falseValue,
      disabled: _disabled,
      required,
      parent: _parent,
      name,
      value = 'on',
      id: _id,
      onUpdateModelValue: _onUpdateModelValue,
      style,
      children,
      onClick,
      onKeyDown,
      onFocus,
      onMouseDown,
      tabIndex,
      ...rest
    } = props
    const renderedChildren =
      typeof children === 'function'
        ? children({
            modelValue: scopeModelValue.value,
            state: state.value,
          })
        : children
    const rovingAttrs = roving.attrs()
    const {
      onKeyDown: rovingKeyDown,
      onFocus: rovingFocus,
      onMouseDown: rovingMouseDown,
      tabindex: rovingTabIndex,
      ...rovingProps
    } = rovingAttrs
    const resolvedTabIndex =
      group && group.rovingFocus.value ? rovingTabIndex : tabIndex

    const root = (
      <Primitive
        {...rest}
        {...rovingProps}
        as={as}
        asChild={asChild}
        elementRef={elementRef}
        id={resolvedId.value}
        role="checkbox"
        aria-checked={
          isIndeterminate(state.value) ? 'mixed' : state.value
        }
        aria-required={required ? true : undefined}
        aria-disabled={interactionDisabled.value ? 'true' : undefined}
        aria-controls={parentAriaControls.value}
        data-state={getState(state.value)}
        data-disabled={nativeDisabled.value ? '' : undefined}
        disabled={nativeDisabled.value ? true : undefined}
        tabIndex={resolvedTabIndex}
        style={style}
        onClick={mergeEventHandlers(onClick, handleClick)}
        onKeyDown={mergeEventHandlers(
          mergeEventHandlers(onKeyDown, rovingKeyDown),
          handleKeyDown,
        )}
        onFocus={mergeEventHandlers(onFocus, rovingFocus)}
        onMouseDown={mergeEventHandlers(onMouseDown, rovingMouseDown)}
      >
        {renderedChildren}
      </Primitive>
    )

    const providerChildren: any[] = [root]
    if (name && !group) {
      providerChildren.push(
        createElement('input', {
          type: 'checkbox',
          name,
          value: String(value ?? 'on'),
          checked: state.value === true,
          disabled: nativeDisabled.value,
          required: !!required,
          tabIndex: -1,
          'aria-hidden': 'true',
          'aria-label': name,
          'data-hidden': '',
          style: VISUALLY_HIDDEN_STYLE,
        }),
      )
    }
    return createElement(CheckboxContext.Provider, {
      value: context,
      children:
        providerChildren.length === 1
          ? providerChildren[0]
          : providerChildren,
    })
  }
}, 'CheckboxRoot')

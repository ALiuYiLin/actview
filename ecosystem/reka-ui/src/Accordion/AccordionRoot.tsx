import {
  computed,
  defineComponent,
  ref,
} from 'actview'
import { createElement } from '@actview/jsx'
import type { VNodeChildren } from '@actview/jsx'
import { isEqualValue } from '../internal/equality'
import { mergeEventHandlers } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useSingleOrMultiple } from '../internal/singleOrMultiple'
import type { SingleOrMultipleType } from '../internal/singleOrMultiple'
import { AccordionRootContext } from './context'
import type { AccordionRootContextValue } from './context'

export interface AccordionRootScope {
  modelValue: string | string[] | undefined
}

export interface AccordionRootProps extends PrimitiveProps {
  type?: SingleOrMultipleType
  modelValue?: string | string[]
  defaultValue?: string | string[]
  onUpdateModelValue?: (value: string | string[] | undefined) => void
  /** In single mode allow clicking the open item to close it. */
  collapsible?: boolean
  disabled?: boolean
  orientation?: 'horizontal' | 'vertical'
  dir?: 'ltr' | 'rtl'
  unmountOnHide?: boolean
  children?: VNodeChildren | ((scope: AccordionRootScope) => any)
}

export const AccordionRoot = defineComponent(function AccordionRoot(
  props: AccordionRootProps,
) {
  const state = useSingleOrMultiple({
    type: () => props.type,
    modelValue: () => props.modelValue,
    defaultValue: () => props.defaultValue,
    onChange: (value) => props.onUpdateModelValue?.(value),
  })
  const disabled = computed(() => props.disabled === true)
  const orientation = computed<'horizontal' | 'vertical'>(() =>
    props.orientation === 'horizontal' ? 'horizontal' : 'vertical',
  )
  const dir = computed<'ltr' | 'rtl'>(() => props.dir ?? 'ltr')
  const unmountOnHide = computed(() => props.unmountOnHide !== false)
  const collapsible = computed(() => props.collapsible === true)
  const parentElement = ref<HTMLElement | null>(null)

  const changeModelValue = (value: string): void => {
    if (disabled.value) return
    if (
      state.isSingle.value &&
      isEqualValue(state.modelValue.value, value) &&
      !collapsible.value
    ) {
      return
    }
    state.changeModelValue(value)
  }

  const context: AccordionRootContextValue = {
    modelValue: state.modelValue,
    isSingle: state.isSingle,
    disabled,
    orientation,
    dir,
    unmountOnHide,
    collapsible,
    parentElement,
    changeModelValue,
  }

  const handleKeyDown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented) return
    const root = parentElement.value
    if (!root) return
    const target = event.target as HTMLElement | null
    const trigger = target?.closest?.(
      '[data-reka-accordion-trigger]',
    ) as HTMLElement | null
    if (!trigger || !root.contains(trigger)) return
    let key = event.key
    if (orientation.value === 'vertical') {
      if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(key)) return
    } else if (dir.value === 'rtl') {
      if (key === 'ArrowLeft') key = 'ArrowRight'
      else if (key === 'ArrowRight') key = 'ArrowLeft'
    }
    if (
      orientation.value === 'horizontal' &&
      !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key)
    ) {
      return
    }
    const triggers = Array.from(
      root.querySelectorAll<HTMLElement>('[data-reka-accordion-trigger]'),
    ).filter((element) => {
      if (element.hasAttribute('data-disabled')) return false
      if (element.getAttribute('aria-disabled') === 'true') return false
      return !(element as HTMLButtonElement).disabled
    })
    const index = triggers.indexOf(trigger)
    if (index < 0) return
    let nextIndex = index
    if (key === 'Home') nextIndex = 0
    else if (key === 'End') nextIndex = triggers.length - 1
    else if (key === 'ArrowDown' || key === 'ArrowRight') {
      nextIndex = (index + 1) % triggers.length
    } else {
      nextIndex = (index - 1 + triggers.length) % triggers.length
    }
    const next = triggers[nextIndex]
    if (!next) return
    event.preventDefault()
    next.focus({ preventScroll: true })
  }

  return () => {
    const {
      as = 'div',
      asChild = false,
      type: _type,
      modelValue: _modelValue,
      defaultValue: _defaultValue,
      onUpdateModelValue: _onUpdateModelValue,
      collapsible: _collapsible,
      disabled: _disabled,
      orientation: _orientation,
      dir: _dir,
      unmountOnHide: _unmountOnHide,
      children,
      onKeyDown,
      ...rest
    } = props
    const content =
      typeof children === 'function'
        ? children({ modelValue: state.modelValue.value })
        : children
    const root = (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        elementRef={parentElement}
        onKeyDown={mergeEventHandlers(onKeyDown, handleKeyDown)}
      >
        {content}
      </Primitive>
    )
    return createElement(AccordionRootContext.Provider, {
      value: context,
      children: root,
    })
  }
}, 'AccordionRoot')

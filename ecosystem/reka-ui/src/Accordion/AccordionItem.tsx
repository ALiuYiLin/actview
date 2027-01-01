import {
  computed,
  defineComponent,
  ref,
  useId,
} from 'actview'
import { createElement } from '@actview/jsx'
import type { VNodeChildren } from '@actview/jsx'
import { isEqualValue, containsValue } from '../internal/equality'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { AccordionItemContext, useAccordionRootContext } from './context'
import type { AccordionItemContextValue } from './context'

export interface AccordionItemScope {
  open: boolean
}

export interface AccordionItemProps extends PrimitiveProps {
  /** Unique item value inside the accordion. */
  value: string
  disabled?: boolean
  unmountOnHide?: boolean
  children?: VNodeChildren | ((scope: AccordionItemScope) => any)
}

export const AccordionItem = defineComponent(function AccordionItem(
  props: AccordionItemProps,
) {
  const root = useAccordionRootContext('AccordionItem')
  const open = computed(() => {
    if (root.isSingle.value) {
      return isEqualValue(root.modelValue.value, props.value)
    }
    return (
      Array.isArray(root.modelValue.value) &&
      containsValue(root.modelValue.value, props.value)
    )
  })
  const disabled = computed(() => root.disabled.value || props.disabled === true)
  const unmountOnHide = computed(
    () => props.unmountOnHide ?? root.unmountOnHide.value,
  )
  const generatedTriggerId = `${useId()}-accordion-trigger`
  const generatedContentId = `${useId()}-accordion-content`
  const triggerId = ref(generatedTriggerId)
  const contentId = ref(generatedContentId)
  const context: AccordionItemContextValue = {
    value: props.value,
    open,
    disabled,
    unmountOnHide,
    triggerId,
    contentId,
    generatedTriggerId,
    generatedContentId,
  }

  return () => {
    const {
      as = 'div',
      asChild = false,
      value: _value,
      disabled: _disabled,
      unmountOnHide: _unmountOnHide,
      children,
      ...rest
    } = props
    const content =
      typeof children === 'function' ? children({ open: open.value }) : children
    const rootNode = (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        data-state={open.value ? 'open' : 'closed'}
        data-disabled={disabled.value ? '' : undefined}
        data-orientation={root.orientation.value}
      >
        {content}
      </Primitive>
    )
    return createElement(AccordionItemContext.Provider, {
      value: context,
      children: rootNode,
    })
  }
}, 'AccordionItem')

import { jsx } from '@actview/jsx'
import { defineComponent } from 'actview'
import {
  mergeProps,
  mergeRefs,
  renderableChildren,
} from './merge'

const NATIVE_DISABLED_TAGS = new Set([
  'button',
  'input',
  'select',
  'textarea',
  'fieldset',
  'option',
  'optgroup',
])

function normalizeDisabled(tag: string, attrs: Record<string, any>): void {
  if (attrs.disabled === false) {
    delete attrs.disabled
    return
  }
  if (attrs.disabled && !NATIVE_DISABLED_TAGS.has(tag)) {
    delete attrs.disabled
    if (attrs['aria-disabled'] === undefined) attrs['aria-disabled'] = 'true'
  }
}

export interface PrimitiveProps {
  /** Element used when `asChild` is not enabled. */
  as?: string
  /** Merge the component attributes into the single native child node. */
  asChild?: boolean
  /** Internal DOM ref hook, passed to the rendered native node. */
  elementRef?: any
  /**
   * Scope attribute name injected by `@10coding/jsx-scoped` in integrations
   * such as ActView VitePress. Its value is the `data-v-*` attribute to bind.
   */
  scopedId?: string
  children?: any
  [key: string]: any
}

/**
 * Render a native element (or merge attributes into one native child).
 *
 * ActView does not expose Vue's cloneVNode/mergeProps at runtime. The VNode
 * shape is public, so this local adapter can keep `asChild` useful without
 * depending on runtime internals. Its contract is deliberately narrower than
 * Reka's Vue attrs fallthrough: only a single native element is supported.
 */
export function renderPrimitive(input: PrimitiveProps): any {
  const {
    as = 'div',
    asChild = false,
    elementRef,
    scopedId,
    children,
    ...attrs
  } = input

  const applyScope = (target: Record<string, any>): void => {
    if (typeof scopedId === 'string' && scopedId) target[scopedId] = ''
  }

  if (typeof children === 'function') {
    const callbackProps: Record<string, any> = { ...attrs }
    applyScope(callbackProps)
    if (elementRef) callbackProps.ref = elementRef
    return children(callbackProps)
  }

  if (asChild) {
    const candidates = renderableChildren(children)
    if (candidates.length === 0) return null
    if (candidates.length > 1) {
      throw new Error(
        '[reka-ui] asChild requires exactly one native element child.',
      )
    }
    const child = candidates[0]
    if (
      !child ||
      typeof child !== 'object' ||
      child.$$typeof == null ||
      typeof child.type !== 'string'
    ) {
      throw new Error(
        '[reka-ui] asChild requires one native element child. Use function children to compose a custom component.',
      )
    }
    const attrsWithScope: Record<string, any> = { ...attrs }
    applyScope(attrsWithScope)
    const merged = mergeProps(attrsWithScope, child.props ?? {})
    if (child.type === 'button' && merged.type === undefined) {
      merged.type = 'button'
    }
    normalizeDisabled(child.type, merged)
    return {
      ...child,
      props: merged,
      ref: mergeRefs(elementRef, child.ref),
    }
  }

  const nextAttrs: Record<string, any> = { ...attrs }
  applyScope(nextAttrs)
  if (as === 'button' && nextAttrs.type === undefined) {
    nextAttrs.type = 'button'
  }
  if (nextAttrs.disabled === false) nextAttrs.disabled = undefined
  normalizeDisabled(as, nextAttrs)
  return jsx(as as any, {
    ...nextAttrs,
    ref: elementRef,
    children,
  } as any)
}

/** Public primitive: prefer `<Primitive as="button">` over a bare tag. */
export const Primitive = defineComponent(function Primitive(props: PrimitiveProps) {
  return () => renderPrimitive(props)
}, 'Primitive')

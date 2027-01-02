import { jsx } from '@actview/jsx'
import {
  mergeProps,
  mergeRefs,
  renderableChildren,
  setRef,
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
  /** Merge the component attributes into one element or custom component child. */
  asChild?: boolean
  /** Internal DOM ref hook, resolved to the rendered DOM element. */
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
 * Render a native element (or merge attributes into one asChild target).
 *
 * `asChild` accepts a single native element or custom component VNode. Custom
 * components receive the merged attributes as props and are expected to forward
 * them to their rendered element (the same contract as a distributed slot).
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
        '[reka-ui] asChild requires exactly one element or component child.',
      )
    }
    const child = candidates[0]
    const target = getAsChildTarget(child)
    if (!target) {
      throw new Error(
        '[reka-ui] asChild requires a single native element or component child.',
      )
    }
    const attrsWithScope: Record<string, any> = { ...attrs }
    applyScope(attrsWithScope)
    const merged = mergeProps(attrsWithScope, child.props ?? {})
    if (target === 'element') {
      if (child.type === 'button' && merged.type === undefined) {
        merged.type = 'button'
      }
      normalizeDisabled(child.type, merged)
    }
    return {
      ...child,
      props: merged,
      ref: createAsChildRef(elementRef, child.ref, target),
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
export function Primitive(props: PrimitiveProps) {
  return <>{renderPrimitive(props)}</>
}

type AsChildTarget = 'element' | 'component'

function getAsChildTarget(child: any): AsChildTarget | null {
  if (!child || typeof child !== 'object' || child.$$typeof == null) {
    return null
  }
  if (typeof child.type === 'string') return 'element'
  if (typeof child.type === 'function') return 'component'
  if (
    child.type &&
    typeof child.type === 'object' &&
    '__setup' in child.type
  ) {
    return 'component'
  }
  return null
}

function isDomElement(value: any): value is Element {
  return !!value && typeof value === 'object' && value.nodeType === 1
}

/**
 * Resolve the first DOM element from a component instance or VNode tree.
 * Template refs for component VNodes receive the component instance, while
 * Reka's internal element refs need the rendered DOM element.
 */
function resolveDomElement(
  value: any,
  seen = new Set<any>(),
): HTMLElement | null {
  if (!value || typeof value !== 'object') return null
  if (isDomElement(value)) return value as HTMLElement
  if (seen.has(value)) return null
  seen.add(value)

  if (Array.isArray(value)) {
    for (const child of value) {
      const element = resolveDomElement(child, seen)
      if (element) return element
    }
    return null
  }

  // Component instance: descend into its rendered subtree.
  if ((value as any).subTree !== undefined) {
    return resolveDomElement((value as any).subTree, seen)
  }

  // Native element VNode.
  if (isDomElement((value as any).el)) return (value as any).el as HTMLElement

  // Component VNode fallback.
  if ((value as any).component?.subTree) {
    const element = resolveDomElement((value as any).component.subTree, seen)
    if (element) return element
  }

  const children =
    (value as any).props?.children ??
    (value as any).__avChildren ??
    (value as any).__children
  if (children !== undefined && children !== value) {
    return resolveDomElement(children, seen)
  }
  return null
}

function createAsChildRef(
  elementRef: any,
  childRef: any,
  target: AsChildTarget,
): any {
  if (!elementRef && !childRef) return null
  if (target === 'element') return mergeRefs(elementRef, childRef)
  if (!elementRef) return childRef
  return (instance: any) => {
    setRef(elementRef, resolveDomElement(instance))
    if (childRef) setRef(childRef, instance)
  }
}

import { isValidElement } from '@actview/jsx'

export function flattenChildren(children: any): any[] {
  if (children == null || typeof children === 'boolean') return []
  if (Array.isArray(children)) return children.flat(Infinity)
  return [children]
}

export function renderableChildren(children: any): any[] {
  return flattenChildren(children).filter(
    (child) =>
      child != null && child !== false && child !== true && child !== '',
  )
}

export function normalizeClass(value: unknown): string {
  if (value == null || value === false || value === true || value === '')
    return ''
  if (typeof value === 'string') return value
  if (typeof value === 'number') return String(value)
  if (Array.isArray(value)) {
    return value.map(normalizeClass).filter(Boolean).join(' ')
  }
  if (typeof value === 'object') {
    return Object.keys(value as Record<string, unknown>)
      .filter((key) => (value as Record<string, unknown>)[key])
      .join(' ')
  }
  return String(value)
}

export function mergeClass(...values: unknown[]): string {
  const tokens: string[] = []
  const seen = new Set<string>()
  for (const value of values) {
    for (const token of normalizeClass(value).split(/\s+/)) {
      if (!token || seen.has(token)) continue
      seen.add(token)
      tokens.push(token)
    }
  }
  return tokens.join(' ')
}

function isPlainObject(value: unknown): value is Record<string, any> {
  return value != null && typeof value === 'object' && !Array.isArray(value)
}

function styleKeyToCss(key: string): string {
  if (key.startsWith('--')) return key
  return key.replace(/\B([A-Z])/g, '-$1').toLowerCase()
}

function styleObjectToCss(style: Record<string, any>): string {
  return Object.keys(style)
    .filter((key) => style[key] != null && style[key] !== false)
    .map((key) => `${styleKeyToCss(key)}:${style[key]}`)
    .join(';')
}

function styleToCss(style: unknown): string {
  if (style == null || style === false || style === true || style === '')
    return ''
  if (typeof style === 'string') return style.trim()
  if (Array.isArray(style)) {
    return style.map(styleToCss).filter(Boolean).join(';')
  }
  if (isPlainObject(style)) return styleObjectToCss(style)
  return String(style)
}

export function mergeStyle(base: unknown, override: unknown): unknown {
  const baseEmpty =
    base == null ||
    base === '' ||
    (isPlainObject(base) && Object.keys(base).length === 0)
  const overrideEmpty =
    override == null ||
    override === '' ||
    (isPlainObject(override) && Object.keys(override).length === 0)
  if (baseEmpty) return override
  if (overrideEmpty) return base
  if (isPlainObject(base) && isPlainObject(override))
    return { ...base, ...override }
  const baseText = styleToCss(base)
  const overrideText = styleToCss(override)
  return baseText && overrideText
    ? `${baseText};${overrideText}`
    : baseText || overrideText
}

function isEventHandlerKey(key: string): boolean {
  return (
    key.length > 2 && key.startsWith('on') && key[2] === key[2].toUpperCase()
  )
}

function callEventHandler(handler: any, event: any): void {
  if (typeof handler === 'function') {
    handler(event)
  } else if (Array.isArray(handler)) {
    for (const item of handler) callEventHandler(item, event)
  }
}

export function mergeEventHandlers(first: any, second: any): any {
  if (!first) return second
  if (!second) return first
  return (event: any) => {
    callEventHandler(first, event)
    callEventHandler(second, event)
  }
}

/**
 * Merge the attributes owned by a component with the attributes already on an
 * `asChild` target. Child callbacks and classes/styles are composed; a plain
 * child prop wins when both sides define it.
 */
export function mergeProps(
  root: Record<string, any>,
  child: Record<string, any>,
): Record<string, any> {
  const result: Record<string, any> = { ...root }
  for (const key of Object.keys(child)) {
    const value = child[key]
    if (key === 'class' || key === 'className') {
      const merged = mergeClass(result.class, result.className, value)
      delete result.className
      if (merged) result.class = merged
      else delete result.class
      continue
    }
    if (key === 'style') {
      result.style = mergeStyle(result.style, value)
      continue
    }
    if (isEventHandlerKey(key) && (result[key] || value)) {
      result[key] = mergeEventHandlers(result[key], value)
      continue
    }
    result[key] = value
  }
  return result
}

export function setRef(ref: any, value: any): void {
  if (!ref) return
  if (typeof ref === 'function') ref(value)
  else if (typeof ref === 'object') ref.value = value
}

export function mergeRefs(...refs: any[]): any {
  const realRefs = refs.filter(Boolean)
  if (realRefs.length === 0) return null
  if (realRefs.length === 1) return realRefs[0]
  return (value: any) => {
    for (const ref of realRefs) setRef(ref, value)
  }
}

export function isVNode(value: any): boolean {
  return isValidElement(value)
}

export function isNativeVNode(value: any): boolean {
  return isVNode(value) && typeof value.type === 'string'
}

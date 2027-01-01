/**
 * Forward the scope attribute supplied by a consumer's scoped CSS compiler.
 * A component's own scope is injected by `@10coding/jsx-scoped` at build time.
 */
export function getScopeAttributes(scopedId?: string): Record<string, string> {
  return typeof scopedId === 'string' && scopedId
    ? { [scopedId]: '' }
    : {}
}

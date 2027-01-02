const SKIPPED_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'LINK',
  'META',
  'TEMPLATE',
  'NOSCRIPT',
])

/**
 * Expose only the target branch to assistive technology while a modal layer is
 * open. This is an intentionally small native replacement for the historical
 * `aria-hidden` utility. The returned cleanup always restores previous values.
 */
export function hideOthers(target: Element): () => void {
  const doc = target.ownerDocument
  const body = doc.body
  if (!body) return () => {}

  const branch: Element[] = []
  let node: Element | null = target
  while (node && node !== body) {
    branch.unshift(node)
    node = node.parentElement
  }
  if (!node) return () => {}

  const changed: Array<{ element: Element; previous: string | null }> = []
  for (const keep of branch) {
    const parent = keep.parentElement
    if (!parent) continue
    for (const child of Array.from(parent.children)) {
      if (child === keep || SKIPPED_TAGS.has(child.tagName)) continue
      if (child.getAttribute('aria-hidden') === 'true') continue
      changed.push({
        element: child,
        previous: child.getAttribute('aria-hidden'),
      })
      child.setAttribute('aria-hidden', 'true')
    }
  }

  return () => {
    for (const { element, previous } of changed) {
      if (previous === null) element.removeAttribute('aria-hidden')
      else element.setAttribute('aria-hidden', previous)
    }
  }
}
